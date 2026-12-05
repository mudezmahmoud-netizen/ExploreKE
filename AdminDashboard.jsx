
import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase";

import {
  collectionGroup,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  LogOut,
} from "lucide-react";

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [processingBookingId, setProcessingBookingId] = useState(null);

  // Verify administrator access
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      try {
        const tokenResult = await currentUser.getIdTokenResult(true);

        setUser(currentUser);
        setIsAdmin(tokenResult.claims.admin === true);
      } catch (error) {
        console.error("Admin verification error:", error);
        setUser(null);
        setIsAdmin(false);
      } finally {
        setChecking(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch bookings from all customers
  useEffect(() => {
    if (!isAdmin) return;

    const fetchAllBookings = async () => {
      setBookingsLoading(true);
      setBookingsError("");

      try {
        const bookingsRef = collectionGroup(db, "bookings");
        const snapshot = await getDocs(bookingsRef);

        const allBookings = snapshot.docs.map((bookingDoc) => ({
          id: bookingDoc.id,
          customerUid: bookingDoc.ref.parent.parent?.id,
          ...bookingDoc.data(),
        }));

        allBookings.sort((a, b) => {
          const dateA = a.createdAt?.seconds || 0;
          const dateB = b.createdAt?.seconds || 0;
          return dateB - dateA;
        });

        setBookings(allBookings);
      } catch (error) {
        console.error("Admin bookings error:", error);
        setBookingsError("Unable to load customer bookings.");
      } finally {
        setBookingsLoading(false);
      }
    };

    fetchAllBookings();
  }, [isAdmin]);

  // Confirm or reject a booking
  const handleBookingStatus = async (booking, newStatus) => {
    if (booking.status !== "pending") {
      return;
    }

    if (!booking.customerUid) {
      alert("Unable to identify the customer for this booking.");
      return;
    }

    try {
      setProcessingBookingId(booking.id);

      const bookingRef = doc(
        db,
        "users",
        booking.customerUid,
        "bookings",
        booking.id
      );

      await updateDoc(bookingRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item.id === booking.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      alert(
        newStatus === "confirmed"
          ? "Booking confirmed successfully!"
          : "Booking rejected successfully!"
      );
    } catch (error) {
      console.error("Booking update error:", error);
      alert(error.message || "Unable to update booking. Please try again.");
    } finally {
      setProcessingBookingId(null);
    }
  };

  if (checking) {
    return (
      <div className="p-10 text-center">
        Checking administrator access...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  return (
    <div className="min-h-screen bg-[#F5FAFA] p-6">

      {/* Header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#A23E18]">
            ExploreKE Management
          </p>

          <h1 className="mt-1 font-serif text-3xl font-bold text-[#00515A]">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Welcome, {user.displayName || user.email}
          </p>
        </div>

        <button
          onClick={() => signOut(auth)}
          className="flex items-center gap-2 rounded-full bg-[#00515A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </header>

      {/* Booking Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm">
          <CalendarCheck className="mb-4 text-[#00515A]" size={28} />
          <p className="text-sm text-gray-500">Total Bookings</p>
          <h2 className="mt-2 text-3xl font-bold text-[#00515A]">
            {bookingsLoading ? "..." : bookings.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm">
          <LayoutDashboard className="mb-4 text-amber-500" size={28} />
          <p className="text-sm text-gray-500">Pending Bookings</p>
          <h2 className="mt-2 text-3xl font-bold text-amber-600">
            {bookingsLoading ? "..." : pendingBookings}
          </h2>
        </div>

        <div className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm">
          <CalendarCheck className="mb-4 text-green-600" size={28} />
          <p className="text-sm text-gray-500">Confirmed Bookings</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {bookingsLoading ? "..." : confirmedBookings}
          </h2>
        </div>

        <div className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm">
          <Users className="mb-4 text-red-500" size={28} />
          <p className="text-sm text-gray-500">Cancelled Bookings</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {bookingsLoading ? "..." : cancelledBookings}
          </h2>
        </div>

      </div>

      {/* Booking Management */}
      <section className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <h2 className="text-xl font-bold text-[#00515A]">
          Booking Management
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          View and manage booking requests submitted by customers.
        </p>

        {bookingsLoading && (
          <p className="mt-6 text-gray-500">
            Loading bookings...
          </p>
        )}

        {bookingsError && (
          <p className="mt-6 text-red-600">
            {bookingsError}
          </p>
        )}

        {!bookingsLoading && !bookingsError && bookings.length === 0 && (
          <p className="mt-6 text-gray-500">
            No customer bookings found.
          </p>
        )}

        <div className="mt-6 space-y-5">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-xl border border-gray-200 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#00515A]">
                    {booking.accommodationName || "Accommodation"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {booking.location}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    booking.status === "confirmed"
                      ? "bg-green-100 text-green-700"
                      : booking.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {booking.status || "pending"}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-sm text-gray-600 sm:grid-cols-2 lg:grid-cols-3">
                <p>
                  <strong>Check-in:</strong> {booking.checkIn}
                </p>

                <p>
                  <strong>Check-out:</strong> {booking.checkOut}
                </p>

                <p>
                  <strong>Guests:</strong> {booking.guests}
                </p>

                <p>
                  <strong>Nights:</strong> {booking.nights}
                </p>

                <p>
                  <strong>Total:</strong> KES{" "}
                  {Number(booking.totalPrice || 0).toLocaleString()}
                </p>
              </div>

              {booking.status === "pending" && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      handleBookingStatus(booking, "confirmed")
                    }
                    disabled={processingBookingId === booking.id}
                    className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processingBookingId === booking.id
                      ? "Processing..."
                      : "Confirm Booking"}
                  </button>

                  <button
                    onClick={() =>
                      handleBookingStatus(booking, "cancelled")
                    }
                    disabled={processingBookingId === booking.id}
                    className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject Booking
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Administrator Account */}
      <div className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <h2 className="text-lg font-bold text-[#00515A]">
          Administrator Account
        </h2>

        <p className="mt-3 text-sm text-gray-600">
          {user.email}
        </p>

        <p className="mt-2 text-sm font-semibold text-green-700">
          Administrator access verified
        </p>
      </div>

      <Link
        to="/"
        className="mt-6 inline-block text-sm font-semibold text-[#00515A] hover:underline"
      >
        Return to ExploreKE homepage
      </Link>

    </div>
  );
}

export default AdminDashboard;
