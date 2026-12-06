import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  runTransaction,
  serverTimestamp,
  query,
  orderBy,
  updateDoc,
} from "firebase/firestore";
import {
  Compass,
  LayoutDashboard,
  Heart,
  CalendarCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
  MapPin,
  ArrowRight,
  Star,
  Trash2,
  CalendarDays,
  Pencil,
} from "lucide-react";

function getSavedImagePath(image) {
  if (!image) return "/images/Watamu%20Reef%20House.webp";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  if (image.startsWith("/images/")) return image;

  const filename = image.replace(/^\.?\/?images\//, "");

  return `/images/${filename
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

function formatDate(date) {
  if (!date) return "Not provided";

  const value = date?.toDate
    ? date.toDate()
    : date instanceof Date
      ? date
      : new Date(date);

  if (Number.isNaN(value.getTime())) return "Not provided";

  return value.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Saved accommodations
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const [savedError, setSavedError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  // Bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");

  // Planned trips
  const [plannedTrips, setPlannedTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState("");
  const [editingTrip, setEditingTrip] = useState(null);
  const [savingTrip, setSavingTrip] = useState(false);
  const [deletingTripId, setDeletingTripId] = useState(null);

  // Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Load planned trips from Firebase
  useEffect(() => {
    let active = true;

    const loadPlannedTrips = async () => {
      if (!user) {
        setPlannedTrips([]);
        setTripsLoading(false);
        return;
      }

      setTripsLoading(true);
      setTripsError("");

      try {
        const tripsRef = collection(db, "users", user.uid, "plannedTrips");

        const tripsQuery = query(tripsRef, orderBy("createdAt", "desc"));

        const snapshot = await getDocs(tripsQuery);

        if (active) {
          const trips = snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }));

          setPlannedTrips(trips);
        }
      } catch (error) {
        console.error("Error loading planned trips:", error);

        if (active) {
          setTripsError("Unable to load your planned trips. Please try again.");
        }
      } finally {
        if (active) {
          setTripsLoading(false);
        }
      }
    };

    loadPlannedTrips();

    return () => {
      active = false;
    };
  }, [user]);

  // Load saved accommodations
  useEffect(() => {
    let active = true;

    const loadSavedDestinations = async () => {
      if (!user) {
        setSavedDestinations([]);
        setSavedLoading(false);
        return;
      }

      setSavedLoading(true);
      setSavedError("");

      try {
        const savedRef = collection(
          db,
          "users",
          user.uid,
          "savedAccommodations",
        );

        const snapshot = await getDocs(savedRef);

        if (active) {
          setSavedDestinations(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            })),
          );
        }
      } catch (error) {
        console.error("Error loading saved destinations:", error);

        if (active) {
          setSavedError(
            "Unable to load your saved destinations. Please try again.",
          );
        }
      } finally {
        if (active) setSavedLoading(false);
      }
    };

    loadSavedDestinations();

    return () => {
      active = false;
    };
  }, [user]);

  // Load customer bookings
  useEffect(() => {
    let active = true;

    const loadBookings = async () => {
      if (!user) {
        setBookings([]);
        setBookingsLoading(false);
        return;
      }

      setBookingsLoading(true);
      setBookingsError("");

      try {
        const bookingsRef = collection(db, "users", user.uid, "bookings");
        const snapshot = await getDocs(bookingsRef);

        if (active) {
          const customerBookings = snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }));

          setBookings(
            customerBookings.sort(
              (a, b) =>
                (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
            ),
          );
        }
      } catch (error) {
        console.error("Error loading bookings:", error);

        if (active) {
          setBookingsError("Unable to load your bookings. Please try again.");
        }
      } finally {
        if (active) setBookingsLoading(false);
      }
    };

    loadBookings();

    return () => {
      active = false;
    };
  }, [user]);

  // Remove a saved accommodation
  const handleRemoveSaved = async (destinationId) => {
    if (!user) return;

    setRemovingId(destinationId);

    try {
      const destinationRef = doc(
        db,
        "users",
        user.uid,
        "savedAccommodations",
        destinationId,
      );

      await deleteDoc(destinationRef);

      setSavedDestinations((previous) =>
        previous.filter((destination) => destination.id !== destinationId),
      );
    } catch (error) {
      console.error("Error removing saved destination:", error);
      alert("Unable to remove this destination. Please try again.");
    } finally {
      setRemovingId(null);
    }
  };
  // Start editing a planned trip
  const handleEditTrip = (trip) => {
    setEditingTrip({
      id: trip.id,
      destination: trip.destination || "",
      duration: trip.duration || "3 days",
      travelDate: trip.travelDate || "",
    });
  };

  // Save changes to Firebase
  const handleSaveTrip = async (event) => {
    event.preventDefault();

    if (!user || !editingTrip) return;

    if (!editingTrip.destination || !editingTrip.travelDate) {
      alert("Please provide a destination and travel date.");
      return;
    }

    setSavingTrip(true);

    try {
      const tripRef = doc(
        db,
        "users",
        user.uid,
        "plannedTrips",
        editingTrip.id,
      );

      await updateDoc(tripRef, {
        destination: editingTrip.destination,
        duration: editingTrip.duration,
        travelDate: editingTrip.travelDate,
        updatedAt: serverTimestamp(),
      });

      setPlannedTrips((previous) =>
        previous.map((trip) =>
          trip.id === editingTrip.id ? { ...trip, ...editingTrip } : trip,
        ),
      );

      setEditingTrip(null);
      alert("Your trip has been updated successfully!");
    } catch (error) {
      console.error("Error updating trip:", error);
      alert("Unable to update your trip. Please try again.");
    } finally {
      setSavingTrip(false);
    }
  };

  // Delete a planned trip from Firebase
  const handleDeleteTrip = async (tripId) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this planned trip?",
    );

    if (!confirmed) return;

    setDeletingTripId(tripId);

    try {
      const tripRef = doc(db, "users", user.uid, "plannedTrips", tripId);

      await deleteDoc(tripRef);

      setPlannedTrips((previous) =>
        previous.filter((trip) => trip.id !== tripId),
      );

      if (editingTrip?.id === tripId) {
        setEditingTrip(null);
      }

      alert("Your planned trip has been deleted.");
    } catch (error) {
      console.error("Error deleting trip:", error);
      alert("Unable to delete this trip. Please try again.");
    } finally {
      setDeletingTripId(null);
    }
  };
  // Cancel a pending booking and release its reserved nights
  const handleCancelBooking = async (bookingId) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    try {
      const bookingRef = doc(db, "users", user.uid, "bookings", bookingId);

      await runTransaction(db, async (transaction) => {
        const bookingSnapshot = await transaction.get(bookingRef);

        if (!bookingSnapshot.exists()) {
          throw new Error("This booking could not be found.");
        }

        const booking = bookingSnapshot.data();

        if ((booking.status || "pending").toLowerCase() !== "pending") {
          throw new Error("Only pending bookings can be cancelled.");
        }

        if (!booking.accommodationId || !booking.checkIn || !booking.checkOut) {
          throw new Error(
            "This booking is missing its accommodation or date information.",
          );
        }

        const startDate = new Date(`${booking.checkIn}T00:00:00.000Z`);
        const endDate = new Date(`${booking.checkOut}T00:00:00.000Z`);

        if (
          Number.isNaN(startDate.getTime()) ||
          Number.isNaN(endDate.getTime()) ||
          endDate <= startDate
        ) {
          throw new Error("This booking has invalid dates.");
        }

        const reservationRefs = [];
        const currentDate = new Date(startDate);

        while (currentDate < endDate) {
          const dateKey = currentDate.toISOString().slice(0, 10);

          reservationRefs.push(
            doc(
              db,
              "accommodationReservations",
              String(booking.accommodationId),
              "dates",
              dateKey,
            ),
          );

          currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }

        const reservationSnapshots = await Promise.all(
          reservationRefs.map((ref) => transaction.get(ref)),
        );

        transaction.update(bookingRef, {
          status: "cancelled",
          cancelledAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        reservationSnapshots.forEach((snapshot) => {
          if (!snapshot.exists()) return;

          if (snapshot.data().bookingId === bookingId) {
            transaction.delete(snapshot.ref);
          }
        });
      });

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "cancelled" }
            : booking,
        ),
      );

      alert("Your booking has been cancelled and its reserved dates released.");
    } catch (error) {
      console.error("Booking cancellation error:", error);
      alert(
        error.message || "Unable to cancel this booking. Please try again.",
      );
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Saved Destinations", icon: Heart },
    { name: "My Bookings", icon: CalendarCheck },
    { name: "My Planned Trips", icon: CalendarDays },
    { name: "My Profile", icon: UserCircle },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5FAFA]">
        <p className="text-[#00515A]">Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const displayName =
    user.displayName || user.email?.split("@")[0] || "Traveler";

  return (
    <div className="flex min-h-screen bg-[#F5FAFA] text-[#173E34]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#DEE3E3] bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#DEE3E3] px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00515A] text-white">
              <Compass size={22} />
            </span>
            <span className="font-serif text-xl font-bold">ExploreKE</span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-[#173E34] lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-6">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Customer Menu
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveSection(item.name);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  activeSection === item.name
                    ? "bg-[#00515A] text-white"
                    : "text-[#3F484A] hover:bg-[#EFF5F5] hover:text-[#00515A]"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#DEE3E3] p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#A23E18] transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-[#DEE3E3] bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-[#00515A] lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="font-serif text-xl font-bold sm:text-2xl">
                {activeSection}
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                Manage your ExploreKE experience
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">{displayName}</p>
              <p className="text-xs text-gray-500">Traveler</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF5F5] text-[#00515A]">
              <UserCircle size={25} />
            </div>
          </div>
        </header>

        <div className="p-5 sm:p-8">
          {/* OVERVIEW */}
          {activeSection === "Overview" && (
            <>
              <div className="mb-8 rounded-2xl bg-[#00515A] p-6 text-white sm:p-8">
                <p className="text-sm text-white/80">
                  Welcome to your dashboard
                </p>

                <h2 className="mt-2 font-serif text-3xl font-bold">
                  Hello, {displayName}!
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
                  Your next Kenyan adventure starts here. Explore destinations,
                  save your favourites, plan trips, and keep track of your
                  bookings.
                </p>

                <Link
                  to="/"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#00515A] transition hover:bg-[#EFF5F5]"
                >
                  Explore Kenya
                  <ArrowRight size={17} />
                </Link>
              </div>

              {/* Statistics */}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Saved Destinations",
                    value: savedLoading ? "..." : savedDestinations.length,
                    icon: Heart,
                  },
                  {
                    title: "My Bookings",
                    value: bookingsLoading ? "..." : bookings.length,
                    icon: CalendarCheck,
                  },
                  {
                    title: "Planned Trips",
                    value: tripsLoading ? "..." : plannedTrips.length,
                    icon: CalendarDays,
                  },
                  {
                    title: "Account Status",
                    value: "Active",
                    icon: UserCircle,
                  },
                ].map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">{stat.title}</p>
                        <Icon className="text-[#00515A]" size={23} />
                      </div>
                      <h3 className="mt-4 text-2xl font-bold">{stat.value}</h3>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions */}
              <div className="mt-8">
                <h3 className="mb-5 font-serif text-xl font-bold">
                  Quick Actions
                </h3>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <button
                    onClick={() => setActiveSection("Saved Destinations")}
                    className="rounded-xl border border-[#DEE3E3] bg-white p-6 text-left transition hover:border-[#00515A]"
                  >
                    <Heart className="mb-4 text-[#A23E18]" size={28} />
                    <h4 className="font-bold">View Saved Destinations</h4>
                    <p className="mt-2 text-sm text-gray-500">
                      Find the places you want to visit.
                    </p>
                  </button>

                  <button
                    onClick={() => setActiveSection("My Bookings")}
                    className="rounded-xl border border-[#DEE3E3] bg-white p-6 text-left transition hover:border-[#00515A]"
                  >
                    <CalendarCheck className="mb-4 text-[#00515A]" size={28} />
                    <h4 className="font-bold">Manage My Bookings</h4>
                    <p className="mt-2 text-sm text-gray-500">
                      Keep track of your travel reservations.
                    </p>
                  </button>

                  <button
                    onClick={() => setActiveSection("My Planned Trips")}
                    className="rounded-xl border border-[#DEE3E3] bg-white p-6 text-left transition hover:border-[#00515A]"
                  >
                    <CalendarDays className="mb-4 text-[#00515A]" size={28} />
                    <h4 className="font-bold">View Planned Trips</h4>
                    <p className="mt-2 text-sm text-gray-500">
                      See the adventures you have planned.
                    </p>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* SAVED DESTINATIONS */}
          {activeSection === "Saved Destinations" && (
            <div>
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold">
                  Your saved destinations
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Your favourite stays, all in one place.
                </p>
              </div>

              {savedLoading ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-10 text-center">
                  <p className="text-sm text-[#00515A]">
                    Loading your saved destinations...
                  </p>
                </div>
              ) : savedError ? (
                <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                  <p className="text-sm text-red-600">{savedError}</p>
                  <button
                    onClick={() => setUser({ ...user })}
                    className="mt-4 rounded-full bg-[#00515A] px-5 py-2 text-sm font-semibold text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : savedDestinations.length === 0 ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-8 text-center">
                  <Heart size={40} className="mx-auto text-[#A23E18]" />
                  <h2 className="mt-4 font-serif text-2xl font-bold">
                    No saved destinations yet
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    You haven't saved any accommodation yet. Explore Kenya and
                    start creating your travel wishlist.
                  </p>
                  <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
                  >
                    Explore destinations
                    <ArrowRight size={17} />
                  </Link>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {savedDestinations.map((destination) => (
                    <article
                      key={destination.id}
                      className="group overflow-hidden rounded-xl border border-[#DEE3E3] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={getSavedImagePath(destination.image)}
                          alt={destination.name}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "/images/Watamu%20Reef%20House.webp";
                          }}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        <button
                          onClick={() => handleRemoveSaved(destination.id)}
                          disabled={removingId === destination.id}
                          title="Remove from saved destinations"
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#A23E18] shadow transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-lg font-bold">
                            {destination.name}
                          </h3>
                          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#AD8146]">
                            <Star size={14} fill="currentColor" />
                            {destination.rating || "N/A"}
                          </span>
                        </div>

                        <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                          <MapPin size={14} />
                          {destination.location}
                        </p>

                        <p className="mt-3 min-h-[40px] text-sm leading-5 text-gray-500">
                          {destination.description}
                        </p>

                        <div className="mt-5 flex items-center justify-between border-t border-[#EDF0ED] pt-4">
                          <div>
                            <p className="font-bold text-[#173E34]">
                              KSh{" "}
                              {(destination.price || 0).toLocaleString("en-KE")}
                            </p>
                            <p className="text-xs text-gray-400">per night</p>
                          </div>

                          <button
                            onClick={() => handleRemoveSaved(destination.id)}
                            disabled={removingId === destination.id}
                            className="text-xs font-semibold text-[#A23E18] hover:text-red-700 disabled:opacity-50"
                          >
                            {removingId === destination.id
                              ? "Removing..."
                              : "Remove"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MY BOOKINGS */}
          {activeSection === "My Bookings" && (
            <div>
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold">Your bookings</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Manage and track your accommodation reservations.
                </p>
              </div>

              {bookingsLoading ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-10 text-center">
                  <p className="text-sm text-[#00515A]">
                    Loading your bookings...
                  </p>
                </div>
              ) : bookingsError ? (
                <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                  <p className="text-sm text-red-600">{bookingsError}</p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-8 text-center">
                  <CalendarCheck size={40} className="mx-auto text-[#00515A]" />
                  <h2 className="mt-4 font-serif text-2xl font-bold">
                    No bookings yet
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    Your accommodation reservations will appear here once you
                    make a booking.
                  </p>
                  <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
                  >
                    Explore accommodations
                    <ArrowRight size={17} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {bookings.map((booking) => {
                    const status = (booking.status || "pending").toLowerCase();

                    const statusStyles = {
                      pending: "bg-amber-100 text-amber-700",
                      confirmed: "bg-green-100 text-green-700",
                      cancelled: "bg-red-100 text-red-700",
                    };

                    return (
                      <article
                        key={booking.id}
                        className="overflow-hidden rounded-xl border border-[#DEE3E3] bg-white shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row">
                          <img
                            src={getSavedImagePath(booking.image)}
                            alt={booking.accommodationName}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src =
                                "/images/Watamu%20Reef%20House.webp";
                            }}
                            className="h-48 w-full object-cover sm:h-auto sm:w-56"
                          />

                          <div className="flex-1 p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <h3 className="font-serif text-xl font-bold">
                                  {booking.accommodationName}
                                </h3>
                                <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                                  <MapPin size={15} />
                                  {booking.location}
                                </p>
                              </div>

                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                                  statusStyles[status] ||
                                  "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                              <div>
                                <p className="text-xs text-gray-400">
                                  Check-in
                                </p>
                                <p className="mt-1 text-sm font-semibold">
                                  {formatDate(booking.checkIn)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400">
                                  Check-out
                                </p>
                                <p className="mt-1 text-sm font-semibold">
                                  {formatDate(booking.checkOut)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400">Guests</p>
                                <p className="mt-1 text-sm font-semibold">
                                  {booking.guests}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400">
                                  Duration
                                </p>
                                <p className="mt-1 text-sm font-semibold">
                                  {booking.nights}{" "}
                                  {booking.nights === 1 ? "night" : "nights"}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400">
                                  Price per night
                                </p>
                                <p className="mt-1 text-sm font-semibold">
                                  KSh{" "}
                                  {(booking.pricePerNight || 0).toLocaleString(
                                    "en-KE",
                                  )}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400">
                                  Total price
                                </p>
                                <p className="mt-1 text-sm font-bold text-[#00515A]">
                                  KSh{" "}
                                  {(booking.totalPrice || 0).toLocaleString(
                                    "en-KE",
                                  )}
                                </p>
                              </div>

                              {status === "pending" && (
                                <div className="col-span-2 sm:col-span-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCancelBooking(booking.id)
                                    }
                                    className="mt-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                  >
                                    Cancel Booking
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MY PLANNED TRIPS */}
          {activeSection === "My Planned Trips" && (
            <div>
              <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold">
                  Your planned trips
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Keep track of the Kenyan adventures you have planned.
                </p>
              </div>

              {tripsLoading ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-10 text-center">
                  <p className="text-sm text-[#00515A]">
                    Loading your planned trips...
                  </p>
                </div>
              ) : tripsError ? (
                <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                  <p className="text-sm text-red-600">{tripsError}</p>
                  <button
                    onClick={() => setUser({ ...user })}
                    className="mt-4 rounded-full bg-[#00515A] px-5 py-2 text-sm font-semibold text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : plannedTrips.length === 0 ? (
                <div className="rounded-xl border border-[#DEE3E3] bg-white p-8 text-center">
                  <CalendarDays size={42} className="mx-auto text-[#00515A]" />
                  <h2 className="mt-4 font-serif text-2xl font-bold">
                    No planned trips yet
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    You haven't created a trip yet. Visit the homepage trip
                    planner to start planning your next adventure.
                  </p>
                  <Link
                    to="/#planner"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
                  >
                    Plan a trip
                    <ArrowRight size={17} />
                  </Link>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {plannedTrips.map((trip) => (
                    <article
                      key={trip.id}
                      className="rounded-xl border border-[#DEE3E3] bg-white p-6 shadow-sm transition hover:shadow-lg"
                    >
                      {editingTrip?.id === trip.id ? (
                        <form onSubmit={handleSaveTrip}>
                          <h3 className="mb-5 font-serif text-xl font-bold">
                            Edit planned trip
                          </h3>

                          <label className="mb-2 block text-sm font-semibold">
                            Destination
                          </label>

                          <select
                            value={editingTrip.destination}
                            onChange={(event) =>
                              setEditingTrip({
                                ...editingTrip,
                                destination: event.target.value,
                              })
                            }
                            className="mb-4 w-full rounded-lg border border-[#DEE3E3] p-3 text-sm outline-none focus:border-[#00515A]"
                          >
                            <option value="Diani Beach">Diani Beach</option>
                            <option value="Lamu Archipelago">
                              Lamu Archipelago
                            </option>
                            <option value="Maasai Mara">Maasai Mara</option>
                            <option value="Lake Naivasha">Lake Naivasha</option>
                            <option value="Mount Kenya">Mount Kenya</option>
                          </select>

                          <label className="mb-2 block text-sm font-semibold">
                            Duration
                          </label>

                          <select
                            value={editingTrip.duration}
                            onChange={(event) =>
                              setEditingTrip({
                                ...editingTrip,
                                duration: event.target.value,
                              })
                            }
                            className="mb-4 w-full rounded-lg border border-[#DEE3E3] p-3 text-sm outline-none focus:border-[#00515A]"
                          >
                            <option value="2 days">2 days</option>
                            <option value="3 days">3 days</option>
                            <option value="4 days">4 days</option>
                            <option value="5 days">5 days</option>
                            <option value="1 week">1 week</option>
                          </select>

                          <label className="mb-2 block text-sm font-semibold">
                            Travel date
                          </label>

                          <input
                            type="date"
                            value={editingTrip.travelDate}
                            onChange={(event) =>
                              setEditingTrip({
                                ...editingTrip,
                                travelDate: event.target.value,
                              })
                            }
                            className="mb-5 w-full rounded-lg border border-[#DEE3E3] p-3 text-sm outline-none focus:border-[#00515A]"
                            required
                          />

                          <div className="flex gap-3">
                            <button
                              type="submit"
                              disabled={savingTrip}
                              className="flex-1 rounded-lg bg-[#00515A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75] disabled:opacity-50"
                            >
                              {savingTrip ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditingTrip(null)}
                              disabled={savingTrip}
                              className="rounded-lg border border-[#DEE3E3] px-4 py-3 text-sm font-semibold hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="mb-5 flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF5F5] text-[#00515A]">
                              <Compass size={25} />
                            </div>

                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                              {trip.status || "Draft"}
                            </span>
                          </div>

                          <h3 className="font-serif text-xl font-bold">
                            {trip.destination || "Kenya Adventure"}
                          </h3>

                          <div className="mt-4 space-y-3 text-sm text-gray-500">
                            <p className="flex items-center gap-2">
                              <CalendarDays
                                size={17}
                                className="text-[#00515A]"
                              />
                              {trip.duration || "Duration not specified"}
                            </p>

                            <p className="flex items-center gap-2">
                              <MapPin size={17} className="text-[#00515A]" />
                              {trip.destination || "Destination not specified"}
                            </p>

                            <p>Travel date: {formatDate(trip.travelDate)}</p>

                            <p>Created: {formatDate(trip.createdAt)}</p>
                          </div>

                          <div className="mt-5 flex gap-3 border-t border-[#EDF0ED] pt-4">
                            <button
                              type="button"
                              onClick={() => handleEditTrip(trip)}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#EFF5F5] px-3 py-2 text-sm font-semibold text-[#00515A] transition hover:bg-[#DCECEC]"
                            >
                              <Pencil size={16} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteTrip(trip.id)}
                              disabled={deletingTripId === trip.id}
                              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                            >
                              <Trash2 size={16} />
                              {deletingTripId === trip.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MY PROFILE */}
          {activeSection === "My Profile" && (
            <div className="max-w-2xl rounded-xl border border-[#DEE3E3] bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF5F5] text-[#00515A]">
                  <UserCircle size={34} />
                </div>

                <div>
                  <h2 className="font-serif text-xl font-bold">
                    {displayName}
                  </h2>
                  <p className="text-sm text-gray-500">ExploreKE Traveler</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    Full name
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {user.displayName || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    Email address
                  </p>
                  <p className="mt-1 text-sm font-medium">{user.email}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    Account ID
                  </p>
                  <p className="mt-1 break-all text-sm font-medium">
                    {user.uid}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default UserDashboard;
