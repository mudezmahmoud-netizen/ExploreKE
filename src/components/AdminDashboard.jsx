import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { accommodations as originalAccommodations } from "../data/TravelData";

import {
  collection,
  collectionGroup,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  addDoc,
  setDoc,
  deleteDoc,
  runTransaction,
} from "firebase/firestore";

import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  LogOut,
  Mail,
  UserCircle,
  X,
  MapPin,
  CalendarDays,
  Heart,
  Home,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Save,
  BedDouble,
  MessageSquare,
  Search,
} from "lucide-react";

const emptyAccommodation = {
  name: "",
  location: "",
  price: "",
  rating: "4.5",
  label: "",
  category: "",
  description: "",
  image: "",
  isAvailable: true,
};

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Booking states
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [processingBookingId, setProcessingBookingId] = useState(null);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // Customer states
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState("");

  // Customer details states
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [savedAccommodations, setSavedAccommodations] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState("");

  // Accommodation management states
  const [accommodations, setAccommodations] = useState([]);
  const [accommodationsLoading, setAccommodationsLoading] = useState(true);
  const [accommodationsError, setAccommodationsError] = useState("");
  const [accommodationMessage, setAccommodationMessage] = useState("");
  const [showAccommodationForm, setShowAccommodationForm] = useState(false);
  const [editingAccommodationId, setEditingAccommodationId] = useState(null);
  const [accommodationForm, setAccommodationForm] =
    useState(emptyAccommodation);
  const [savingAccommodation, setSavingAccommodation] = useState(false);
  const [deletingAccommodationId, setDeletingAccommodationId] = useState(null);

  // Contact message states
  const [contactMessages, setContactMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState("");
  const [messageSearch, setMessageSearch] = useState("");
  const [messageStatusFilter, setMessageStatusFilter] = useState("all");
  const [processingMessageId, setProcessingMessageId] = useState(null);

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

  // Fetch all registered customers
  useEffect(() => {
    if (!isAdmin) return;

    const fetchCustomers = async () => {
      setCustomersLoading(true);
      setCustomersError("");

      try {
        const usersRef = collection(db, "users");
        const snapshot = await getDocs(usersRef);

        const customerList = snapshot.docs
          .map((userDoc) => ({
            id: userDoc.id,
            ...userDoc.data(),
          }))
          .filter((customer) => customer.role === "customer");

        setCustomers(customerList);
      } catch (error) {
        console.error("Customer loading error:", error);
        setCustomersError("Unable to load customer profiles.");
      } finally {
        setCustomersLoading(false);
      }
    };

    fetchCustomers();
  }, [isAdmin]);

  // Fetch accommodations and migrate original listings if collection is empty
  useEffect(() => {
    if (!isAdmin) return;

    const fetchAccommodations = async () => {
      setAccommodationsLoading(true);
      setAccommodationsError("");
      setAccommodationMessage("");

      try {
        const accommodationsRef = collection(db, "accommodations");
        let snapshot = await getDocs(accommodationsRef);

        if (snapshot.empty) {
          for (const stay of originalAccommodations) {
            await setDoc(doc(db, "accommodations", String(stay.id)), {
              ...stay,
              isAvailable: true,
              createdAt: serverTimestamp(),
            });
          }

          snapshot = await getDocs(accommodationsRef);
        }

        const accommodationList = snapshot.docs.map((stayDoc) => ({
          id: stayDoc.id,
          ...stayDoc.data(),
        }));

        accommodationList.sort((a, b) =>
          (a.name || "").localeCompare(b.name || ""),
        );

        setAccommodations(accommodationList);
      } catch (error) {
        console.error("Accommodation loading error:", error);
        setAccommodationsError(
          "Unable to load accommodations. Please check your Firestore rules and try again.",
        );
      } finally {
        setAccommodationsLoading(false);
      }
    };

    fetchAccommodations();
  }, [isAdmin]);

  // Fetch contact messages
  useEffect(() => {
    if (!isAdmin) return;

    const fetchContactMessages = async () => {
      setMessagesLoading(true);
      setMessagesError("");

      try {
        const messagesRef = collection(db, "contactMessages");
        const snapshot = await getDocs(messagesRef);

        const messageList = snapshot.docs.map((messageDoc) => ({
          id: messageDoc.id,
          ...messageDoc.data(),
        }));

        messageList.sort((a, b) => {
          const dateA = a.createdAt?.seconds || 0;
          const dateB = b.createdAt?.seconds || 0;
          return dateB - dateA;
        });

        setContactMessages(messageList);
      } catch (error) {
        console.error("Contact messages loading error:", error);
        setMessagesError("Unable to load contact messages.");
      } finally {
        setMessagesLoading(false);
      }
    };

    fetchContactMessages();
  }, [isAdmin]);

  // Confirm or reject a booking
  const handleBookingStatus = async (booking, newStatus) => {
    if (booking.status !== "pending") return;

    if (!booking.customerUid) {
      alert("Unable to identify the customer for this booking.");
      return;
    }

    try {
      setProcessingBookingId(booking.id);

      const bookingRef = doc(
        db,
        "users",
        String(booking.customerUid),
        "bookings",
        String(booking.id),
      );

      if (newStatus === "confirmed") {
        await updateDoc(bookingRef, {
          status: "confirmed",
          updatedAt: serverTimestamp(),
        });
      } else if (newStatus === "cancelled") {
        const accommodationId = String(booking.accommodationId);

        if (!booking.accommodationId || !booking.checkIn || !booking.checkOut) {
          throw new Error("Booking accommodation or dates are missing.");
        }

        // Generate all reserved nights. Checkout day is excluded.
        const dates = [];
        const currentDate = new Date(`${booking.checkIn}T00:00:00.000Z`);
        const checkoutDate = new Date(`${booking.checkOut}T00:00:00.000Z`);

        if (
          Number.isNaN(currentDate.getTime()) ||
          Number.isNaN(checkoutDate.getTime()) ||
          currentDate >= checkoutDate
        ) {
          throw new Error("The booking dates are invalid.");
        }

        while (currentDate < checkoutDate) {
          dates.push(currentDate.toISOString().slice(0, 10));
          currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }

        await runTransaction(db, async (transaction) => {
          const bookingSnapshot = await transaction.get(bookingRef);

          if (!bookingSnapshot.exists()) {
            throw new Error("This booking could not be found.");
          }

          if (bookingSnapshot.data().status !== "pending") {
            throw new Error("This booking is no longer pending.");
          }

          const reservationRefs = dates.map((date) =>
            doc(
              db,
              "accommodationReservations",
              accommodationId,
              "dates",
              date,
            ),
          );

          const reservationSnapshots = await Promise.all(
            reservationRefs.map((reservationRef) =>
              transaction.get(reservationRef),
            ),
          );

          transaction.update(bookingRef, {
            status: "cancelled",
            updatedAt: serverTimestamp(),
          });

          reservationSnapshots.forEach((reservationSnapshot, index) => {
            if (
              reservationSnapshot.exists() &&
              reservationSnapshot.data().bookingId === booking.id
            ) {
              transaction.delete(reservationRefs[index]);
            }
          });
        });
      }

      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item.id === booking.id ? { ...item, status: newStatus } : item,
        ),
      );

      alert(
        newStatus === "confirmed"
          ? "Booking confirmed successfully!"
          : "Booking cancelled and reserved dates released successfully!",
      );
    } catch (error) {
      console.error("Booking update error:", error);
      alert(error.message || "Unable to update booking. Please try again.");
    } finally {
      setProcessingBookingId(null);
    }
  };

  // Format dates
  const formatDate = (timestamp) => {
    if (!timestamp) return "Not available";

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString();
  };

  // Get customer booking count
  const getCustomerBookingCount = (customerUid) => {
    return bookings.filter((booking) => booking.customerUid === customerUid)
      .length;
  };

  // View customer details
  const handleViewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setSavedAccommodations([]);
    setSavedError("");
    setSavedLoading(true);

    try {
      const savedRef = collection(
        db,
        "users",
        String(customer.id),
        "savedAccommodations",
      );

      const snapshot = await getDocs(savedRef);

      const savedList = snapshot.docs.map((savedDoc) => ({
        id: savedDoc.id,
        ...savedDoc.data(),
      }));

      setSavedAccommodations(savedList);
    } catch (error) {
      console.error("Saved accommodations error:", error);
      setSavedError("Unable to load saved accommodations.");
    } finally {
      setSavedLoading(false);
    }
  };

  // Close customer details
  const closeCustomerDetails = () => {
    setSelectedCustomer(null);
    setSavedAccommodations([]);
    setSavedError("");
  };

  // Open accommodation form for a new listing
  const handleAddAccommodation = () => {
    setEditingAccommodationId(null);
    setAccommodationForm(emptyAccommodation);
    setAccommodationMessage("");
    setShowAccommodationForm(true);
  };

  // Open accommodation form to edit a listing
  const handleEditAccommodation = (stay) => {
    setEditingAccommodationId(String(stay.id));

    setAccommodationForm({
      name: stay.name || "",
      location: stay.location || "",
      price: stay.price ?? "",
      rating: stay.rating ?? "4.5",
      label: stay.label || "",
      category: stay.category || "",
      description: stay.description || "",
      image: stay.image || "",
      isAvailable: stay.isAvailable !== false,
    });

    setAccommodationMessage("");
    setShowAccommodationForm(true);
  };

  // Handle accommodation form changes
  const handleAccommodationInput = (event) => {
    const { name, value, type, checked } = event.target;

    setAccommodationForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Save a new or edited accommodation
  const handleSaveAccommodation = async (event) => {
    event.preventDefault();

    if (
      !accommodationForm.name.trim() ||
      !accommodationForm.location.trim() ||
      !accommodationForm.category.trim() ||
      !accommodationForm.price ||
      !accommodationForm.description.trim()
    ) {
      setAccommodationMessage("Please complete all required fields.");
      return;
    }

    const price = Number(accommodationForm.price);
    const rating = Number(accommodationForm.rating);

    if (!Number.isFinite(price) || price <= 0) {
      setAccommodationMessage("Enter a valid price greater than zero.");
      return;
    }

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      setAccommodationMessage("Rating must be between 0 and 5.");
      return;
    }

    const accommodationData = {
      name: accommodationForm.name.trim(),
      location: accommodationForm.location.trim(),
      price,
      rating,
      label: accommodationForm.label.trim(),
      category: accommodationForm.category.trim(),
      description: accommodationForm.description.trim(),
      image: accommodationForm.image.trim(),
      isAvailable: accommodationForm.isAvailable,
      updatedAt: serverTimestamp(),
    };

    try {
      setSavingAccommodation(true);
      setAccommodationMessage("");

      if (editingAccommodationId !== null) {
        const accommodationRef = doc(
          db,
          "accommodations",
          String(editingAccommodationId),
        );

        await updateDoc(accommodationRef, accommodationData);

        setAccommodations((previous) =>
          previous
            .map((stay) =>
              String(stay.id) === String(editingAccommodationId)
                ? { ...stay, ...accommodationData }
                : stay,
            )
            .sort((a, b) => (a.name || "").localeCompare(b.name || "")),
        );

        setAccommodationMessage("Accommodation updated successfully!");
      } else {
        const accommodationRef = await addDoc(
          collection(db, "accommodations"),
          {
            ...accommodationData,
            createdAt: serverTimestamp(),
          },
        );

        setAccommodations((previous) =>
          [...previous, { id: accommodationRef.id, ...accommodationData }].sort(
            (a, b) => (a.name || "").localeCompare(b.name || ""),
          ),
        );

        setAccommodationMessage("Accommodation added successfully!");
      }

      setShowAccommodationForm(false);
      setEditingAccommodationId(null);
      setAccommodationForm(emptyAccommodation);
    } catch (error) {
      console.error("Accommodation save error:", error);
      setAccommodationMessage(
        error.message || "Unable to save accommodation. Please try again.",
      );
    } finally {
      setSavingAccommodation(false);
    }
  };

  // Change accommodation availability
  const handleAvailability = async (stay) => {
    const newAvailability = stay.isAvailable === false;

    try {
      await updateDoc(doc(db, "accommodations", String(stay.id)), {
        isAvailable: newAvailability,
        updatedAt: serverTimestamp(),
      });

      setAccommodations((previous) =>
        previous.map((item) =>
          String(item.id) === String(stay.id)
            ? { ...item, isAvailable: newAvailability }
            : item,
        ),
      );
    } catch (error) {
      console.error("Availability update error:", error);
      alert("Unable to update accommodation availability.");
    }
  };

  // Delete accommodation
  const handleDeleteAccommodation = async (stay) => {
    if (bookingsLoading || bookingsError) {
      alert("Please wait until bookings have loaded before deleting.");
      return;
    }

    const hasActiveBookings = bookings.some(
      (booking) =>
        String(booking.accommodationId) === String(stay.id) &&
        ["pending", "confirmed"].includes(booking.status),
    );

    if (hasActiveBookings) {
      alert(
        "This accommodation cannot be deleted because it has pending or confirmed bookings. You can mark it as unavailable instead.",
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${stay.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingAccommodationId(String(stay.id));

      await deleteDoc(doc(db, "accommodations", String(stay.id)));

      setAccommodations((previous) =>
        previous.filter((item) => String(item.id) !== String(stay.id)),
      );

      setAccommodationMessage("Accommodation deleted successfully!");
    } catch (error) {
      console.error("Accommodation delete error:", error);
      alert("Unable to delete accommodation. Please try again.");
    } finally {
      setDeletingAccommodationId(null);
    }
  };

  // Update contact message status
  const handleMessageStatus = async (message, newStatus) => {
    try {
      setProcessingMessageId(message.id);

      await updateDoc(doc(db, "contactMessages", message.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      setContactMessages((previousMessages) =>
        previousMessages.map((item) =>
          item.id === message.id ? { ...item, status: newStatus } : item,
        ),
      );
    } catch (error) {
      console.error("Message status update error:", error);
      alert("Unable to update message status. Please try again.");
    } finally {
      setProcessingMessageId(null);
    }
  };

  // Delete contact message
  const handleDeleteMessage = async (message) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the message from ${message.fullName || "this sender"}?`,
    );

    if (!confirmed) return;

    try {
      setProcessingMessageId(message.id);

      await deleteDoc(doc(db, "contactMessages", message.id));

      setContactMessages((previousMessages) =>
        previousMessages.filter((item) => item.id !== message.id),
      );
    } catch (error) {
      console.error("Message deletion error:", error);
      alert("Unable to delete this message. Please try again.");
    } finally {
      setProcessingMessageId(null);
    }
  };

  // Loading administrator access
  if (checking) {
    return (
      <div className="p-10 text-center text-[#00515A]">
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

  // Booking statistics
  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed",
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled",
  ).length;

  const availableAccommodations = accommodations.filter(
    (stay) => stay.isAvailable !== false,
  ).length;

  const customerBookings = selectedCustomer
    ? bookings.filter((booking) => booking.customerUid === selectedCustomer.id)
    : [];

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const customer = customers.find((item) => item.id === booking.customerUid);

    const searchText = bookingSearch.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      booking.accommodationName?.toLowerCase().includes(searchText) ||
      booking.location?.toLowerCase().includes(searchText) ||
      customer?.fullName?.toLowerCase().includes(searchText) ||
      customer?.email?.toLowerCase().includes(searchText);

    const matchesStatus =
      bookingStatusFilter === "all" || booking.status === bookingStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filter contact messages
  const filteredMessages = contactMessages.filter((message) => {
    const searchText = messageSearch.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      message.fullName?.toLowerCase().includes(searchText) ||
      message.contact?.toLowerCase().includes(searchText) ||
      message.topic?.toLowerCase().includes(searchText) ||
      message.message?.toLowerCase().includes(searchText);

    const matchesStatus =
      messageStatusFilter === "all" || message.status === messageStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const newMessagesCount = contactMessages.filter(
    (message) => message.status === "new",
  ).length;

  return (
    <div className="min-h-screen bg-[#F5FAFA] p-4 sm:p-6">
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
          className="flex items-center gap-2 rounded-full bg-[#00515A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F6B75]"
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

      {/* Accommodation Management */}
      <section className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#00515A]">
              <Home size={22} />
              Accommodation Management
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Add, edit, remove and manage your accommodation listings.
            </p>
          </div>

          <button
            onClick={handleAddAccommodation}
            className="flex items-center gap-2 rounded-full bg-[#00515A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F6B75]"
          >
            <Plus size={18} />
            Add Accommodation
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-[#F5FAFA] p-4">
            <p className="text-sm text-gray-500">Total Accommodations</p>
            <p className="mt-1 text-2xl font-bold text-[#00515A]">
              {accommodationsLoading ? "..." : accommodations.length}
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-sm text-gray-500">Available Accommodations</p>
            <p className="mt-1 text-2xl font-bold text-green-700">
              {accommodationsLoading ? "..." : availableAccommodations}
            </p>
          </div>
        </div>

        {accommodationMessage && (
          <p className="mb-5 rounded-lg bg-[#EFF5F5] p-3 text-sm text-[#00515A]">
            {accommodationMessage}
          </p>
        )}

        {accommodationsLoading && (
          <p className="py-8 text-center text-gray-500">
            Loading accommodations...
          </p>
        )}

        {accommodationsError && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {accommodationsError}
          </div>
        )}

        {!accommodationsLoading &&
          !accommodationsError &&
          accommodations.length === 0 && (
            <p className="py-8 text-center text-gray-500">
              No accommodations found. Add your first accommodation.
            </p>
          )}

        {!accommodationsLoading &&
          !accommodationsError &&
          accommodations.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {accommodations.map((stay) => (
                <div
                  key={stay.id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  {stay.image ? (
                    <img
                      src={stay.image}
                      alt={stay.name}
                      className="h-48 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-[#EFF5F5] text-[#00515A]">
                      <BedDouble size={42} />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[#00515A]">
                          {stay.name}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin size={14} />
                          {stay.location}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          stay.isAvailable === false
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {stay.isAvailable === false
                          ? "Unavailable"
                          : "Available"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-gray-500">
                      {stay.category}
                    </p>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {stay.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                      <div>
                        <p className="font-bold text-[#00515A]">
                          KES {Number(stay.price || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          per night · Rating {stay.rating || "N/A"}
                        </p>
                      </div>

                      <button
                        onClick={() => handleAvailability(stay)}
                        title={
                          stay.isAvailable === false
                            ? "Mark as available"
                            : "Mark as unavailable"
                        }
                        className="rounded-lg bg-[#EFF5F5] p-2 text-[#00515A] hover:bg-[#DDECEB]"
                      >
                        {stay.isAvailable === false ? (
                          <Eye size={18} />
                        ) : (
                          <EyeOff size={18} />
                        )}
                      </button>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handleEditAccommodation(stay)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#00515A] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0F6B75]"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteAccommodation(stay)}
                        disabled={deletingAccommodationId === String(stay.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        {deletingAccommodationId === String(stay.id)
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
      </section>

      {/* Add / Edit Accommodation Form */}
      {showAccommodationForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
              <div>
                <p className="text-sm font-semibold text-[#A23E18]">
                  ExploreKE Listings
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#00515A]">
                  {editingAccommodationId !== null
                    ? "Edit Accommodation"
                    : "Add New Accommodation"}
                </h2>
              </div>

              <button
                onClick={() => {
                  setShowAccommodationForm(false);
                  setEditingAccommodationId(null);
                  setAccommodationForm(emptyAccommodation);
                  setAccommodationMessage("");
                }}
                aria-label="Close accommodation form"
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSaveAccommodation} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Accommodation Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={accommodationForm.name}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                    placeholder="e.g. Coastal Villa"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Location *
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={accommodationForm.location}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                    placeholder="e.g. Diani Beach, Kwale"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Price per Night (KES) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    min="1"
                    value={accommodationForm.price}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                    placeholder="18500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Rating (0–5)
                  </label>
                  <input
                    type="number"
                    name="rating"
                    min="0"
                    max="5"
                    step="0.1"
                    value={accommodationForm.rating}
                    onChange={handleAccommodationInput}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Category *
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={accommodationForm.category}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                    placeholder="e.g. Beach Villa"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Listing Label
                  </label>
                  <input
                    type="text"
                    name="label"
                    value={accommodationForm.label}
                    onChange={handleAccommodationInput}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                    placeholder="e.g. Resident rate"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Image URL or Image Path
                </label>
                <input
                  type="text"
                  name="image"
                  value={accommodationForm.image}
                  onChange={handleAccommodationInput}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                  placeholder="/images/accommodation.jpeg"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={accommodationForm.description}
                  onChange={handleAccommodationInput}
                  required
                  rows="4"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
                  placeholder="Describe the accommodation and its features..."
                />
              </div>

              <label className="flex items-center gap-3 rounded-lg bg-[#F5FAFA] p-4 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={accommodationForm.isAvailable}
                  onChange={handleAccommodationInput}
                  className="h-4 w-4 accent-[#00515A]"
                />
                This accommodation is available for booking
              </label>

              {accommodationMessage && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {accommodationMessage}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAccommodationForm(false);
                    setEditingAccommodationId(null);
                    setAccommodationForm(emptyAccommodation);
                    setAccommodationMessage("");
                  }}
                  className="rounded-full border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingAccommodation}
                  className="flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75] disabled:opacity-50"
                >
                  <Save size={17} />
                  {savingAccommodation
                    ? "Saving..."
                    : editingAccommodationId !== null
                      ? "Save Changes"
                      : "Add Accommodation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Management */}
      <section className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#00515A]">
              Customer Management
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              View registered customers and their booking activity.
            </p>
          </div>

          <div className="rounded-lg bg-[#EFF5F5] px-4 py-2">
            <span className="text-sm font-semibold text-[#00515A]">
              {customersLoading
                ? "Loading..."
                : `${customers.length} Customers`}
            </span>
          </div>
        </div>

        {customersLoading && (
          <p className="py-6 text-center text-gray-500">Loading customers...</p>
        )}

        {customersError && (
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {customersError}
          </p>
        )}

        {!customersLoading && !customersError && customers.length === 0 && (
          <p className="py-6 text-center text-gray-500">
            No registered customers found.
          </p>
        )}

        {!customersLoading && !customersError && customers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-[#F5FAFA] text-sm text-gray-600">
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Email Address</th>
                  <th className="px-4 py-4">Registration Date</th>
                  <th className="px-4 py-4">Bookings</th>
                  <th className="px-4 py-4">Account Type</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-gray-100 hover:bg-[#F8FBFB]"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F0EF] text-[#00515A]">
                          <UserCircle size={23} />
                        </div>

                        <span className="font-semibold text-gray-800">
                          {customer.fullName || "Unnamed Customer"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      <span className="flex items-center gap-2">
                        <Mail size={15} />
                        {customer.email || "No email"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {formatDate(customer.createdAt)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-[#EFF5F5] px-3 py-1 text-sm font-semibold text-[#00515A]">
                        {getCustomerBookingCount(customer.id)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Customer
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleViewCustomer(customer)}
                        className="rounded-lg bg-[#00515A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0F6B75]"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Contact Messages Management */}
      <section className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#00515A]">
              <MessageSquare size={22} />
              Contact Messages
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              View and manage messages submitted through the ExploreKE contact
              form.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-lg bg-[#EFF5F5] px-4 py-3">
              <p className="text-xs text-gray-500">Total Messages</p>
              <p className="text-xl font-bold text-[#00515A]">
                {messagesLoading ? "..." : contactMessages.length}
              </p>
            </div>

            <div className="rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-xs text-gray-500">New Messages</p>
              <p className="text-xl font-bold text-amber-600">
                {messagesLoading ? "..." : newMessagesCount}
              </p>
            </div>
          </div>
        </div>

        {/* Search and filter */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={messageSearch}
              onChange={(event) => setMessageSearch(event.target.value)}
              placeholder="Search name, contact, topic or message..."
              className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-[#00515A]"
            />
          </div>

          <select
            value={messageStatusFilter}
            onChange={(event) => setMessageStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#00515A]"
          >
            <option value="all">All Messages</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        <p className="mt-3 text-sm text-gray-500">
          Showing {filteredMessages.length} of {contactMessages.length} messages
        </p>

        {messagesLoading && (
          <p className="py-8 text-center text-gray-500">
            Loading contact messages...
          </p>
        )}

        {messagesError && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {messagesError}
          </p>
        )}

        {!messagesLoading && !messagesError && contactMessages.length === 0 && (
          <div className="py-12 text-center">
            <Mail size={40} className="mx-auto mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No Contact Messages Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Messages submitted through your Contact page will appear here.
            </p>
          </div>
        )}

        {!messagesLoading && !messagesError && filteredMessages.length > 0 && (
          <div className="mt-6 space-y-5">
            {filteredMessages.map((message) => (
              <div
                key={message.id}
                className="rounded-xl border border-gray-200 p-5 transition hover:border-[#B8CECC]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#00515A]">
                      {message.fullName || "Unknown Sender"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {message.contact || "No contact information"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      message.status === "resolved"
                        ? "bg-green-100 text-green-700"
                        : message.status === "read"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {message.status || "new"}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                  <p>
                    <strong>Topic:</strong> {message.topic || "General enquiry"}
                  </p>

                  <p>
                    <strong>Date:</strong> {formatDate(message.createdAt)}
                  </p>
                </div>

                <div className="mt-4 rounded-lg bg-[#F5FAFA] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                    {message.message}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor={`message-status-${message.id}`}
                    className="text-sm font-semibold text-gray-600"
                  >
                    Update Status:
                  </label>

                  <select
                    id={`message-status-${message.id}`}
                    value={message.status || "new"}
                    disabled={processingMessageId === message.id}
                    onChange={(event) =>
                      handleMessageStatus(message, event.target.value)
                    }
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#00515A] disabled:opacity-50"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  <button
                    onClick={() => handleDeleteMessage(message)}
                    disabled={processingMessageId === message.id}
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>

                  {processingMessageId === message.id && (
                    <span className="text-xs text-gray-500">Processing...</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!messagesLoading &&
          !messagesError &&
          contactMessages.length > 0 &&
          filteredMessages.length === 0 && (
            <p className="py-8 text-center text-gray-500">
              No messages match your search or selected filter.
            </p>
          )}
      </section>

      {/* Booking Management */}
      <section className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <h2 className="text-xl font-bold text-[#00515A]">Booking Management</h2>

        <p className="mt-2 text-sm text-gray-500">
          View and manage booking requests submitted by customers.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={bookingSearch}
            onChange={(event) => setBookingSearch(event.target.value)}
            placeholder="Search customer or accommodation..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#00515A]"
          />

          <select
            value={bookingStatusFilter}
            onChange={(event) => setBookingStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#00515A]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <p className="mt-3 text-sm text-gray-500">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </p>

        {bookingsLoading && (
          <p className="mt-6 text-gray-500">Loading bookings...</p>
        )}

        {bookingsError && <p className="mt-6 text-red-600">{bookingsError}</p>}

        {!bookingsLoading && !bookingsError && bookings.length === 0 && (
          <p className="mt-6 text-gray-500">No customer bookings found.</p>
        )}

        <div className="mt-6 space-y-5">
          {filteredBookings.map((booking) => (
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
                  <strong>Customer:</strong>{" "}
                  {customers.find(
                    (customer) => customer.id === booking.customerUid,
                  )?.fullName ||
                    booking.userId ||
                    "Not available"}
                </p>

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
                    onClick={() => handleBookingStatus(booking, "confirmed")}
                    disabled={processingBookingId === booking.id}
                    className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processingBookingId === booking.id
                      ? "Processing..."
                      : "Confirm Booking"}
                  </button>

                  <button
                    onClick={() => handleBookingStatus(booking, "cancelled")}
                    disabled={processingBookingId === booking.id}
                    className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject Booking
                  </button>
                </div>
              )}
            </div>
          ))}

          {!bookingsLoading &&
            !bookingsError &&
            filteredBookings.length === 0 && (
              <p className="py-6 text-center text-gray-500">
                No bookings match your search or selected filter.
              </p>
            )}
        </div>
      </section>

      {/* Administrator Account */}
      <div className="mt-8 rounded-xl border border-[#DEE3E3] bg-white p-6">
        <h2 className="text-lg font-bold text-[#00515A]">
          Administrator Account
        </h2>

        <p className="mt-3 text-sm text-gray-600">{user.email}</p>

        <p className="mt-2 text-sm font-semibold text-green-700">
          Administrator access verified
        </p>
      </div>

      {/* Return to Homepage */}
      <Link
        to="/"
        className="mt-6 inline-block text-sm font-semibold text-[#00515A] hover:underline"
      >
        Return to ExploreKE homepage
      </Link>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeCustomerDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-5">
              <div>
                <p className="text-sm font-semibold text-[#A23E18]">
                  ExploreKE Customer
                </p>

                <h2 className="mt-1 text-2xl font-bold text-[#00515A]">
                  Customer Details
                </h2>
              </div>

              <button
                onClick={closeCustomerDetails}
                aria-label="Close customer details"
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* Customer Profile */}
            <section className="mt-6 rounded-xl bg-[#F5FAFA] p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#00515A] text-white">
                  <UserCircle size={32} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#00515A]">
                    {selectedCustomer.fullName || "Unnamed Customer"}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Customer ID</p>
                  <p className="mt-1 break-all text-sm font-medium">
                    {selectedCustomer.id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Account Type</p>
                  <p className="mt-1 text-sm font-medium">Customer</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Registration Date</p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(selectedCustomer.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Total Bookings</p>
                  <p className="mt-1 text-sm font-medium">
                    {customerBookings.length}
                  </p>
                </div>
              </div>
            </section>

            {/* Booking History */}
            <section className="mt-7">
              <h3 className="text-lg font-bold text-[#00515A]">
                Booking History
              </h3>

              {customerBookings.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  This customer has not made any bookings.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {customerBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-xl border border-gray-200 p-4"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-[#00515A]">
                            {booking.accommodationName || "Accommodation"}
                          </h4>

                          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                            <MapPin size={14} />
                            {booking.location || "Location unavailable"}
                          </p>
                        </div>

                        <span
                          className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${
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

                      <div className="mt-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                        <p>
                          <CalendarDays size={14} className="mr-1 inline" />
                          <strong>Check-in:</strong> {booking.checkIn || "N/A"}
                        </p>

                        <p>
                          <CalendarDays size={14} className="mr-1 inline" />
                          <strong>Check-out:</strong>{" "}
                          {booking.checkOut || "N/A"}
                        </p>

                        <p>
                          <strong>Guests:</strong> {booking.guests ?? "N/A"}
                        </p>

                        <p>
                          <strong>Nights:</strong> {booking.nights ?? "N/A"}
                        </p>

                        <p className="sm:col-span-2">
                          <strong>Total:</strong> KES{" "}
                          {Number(booking.totalPrice || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Saved Accommodations */}
            <section className="mt-7">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#00515A]">
                <Heart size={19} />
                Saved Accommodations
              </h3>

              {savedLoading && (
                <p className="mt-4 text-sm text-gray-500">
                  Loading saved accommodations...
                </p>
              )}

              {savedError && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {savedError}
                </p>
              )}

              {!savedLoading &&
                !savedError &&
                savedAccommodations.length === 0 && (
                  <p className="mt-4 text-sm text-gray-500">
                    This customer has no saved accommodations.
                  </p>
                )}

              {!savedLoading &&
                !savedError &&
                savedAccommodations.length > 0 && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {savedAccommodations.map((stay) => (
                      <div
                        key={stay.id}
                        className="rounded-xl border border-gray-200 p-4"
                      >
                        <h4 className="font-semibold text-[#00515A]">
                          {stay.name ||
                            stay.accommodationName ||
                            "Saved Accommodation"}
                        </h4>

                        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin size={14} />
                          {stay.location || "Location unavailable"}
                        </p>

                        {stay.price != null && (
                          <p className="mt-2 text-sm font-semibold">
                            KES {Number(stay.price).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
            </section>

            {/* Modal Footer */}
            <div className="mt-7 border-t border-gray-200 pt-5 text-right">
              <button
                onClick={closeCustomerDetails}
                className="rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F6B75]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
