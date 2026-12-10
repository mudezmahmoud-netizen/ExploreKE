import { useEffect, useMemo, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  onAuthStateChanged,
  signOut,
  getIdTokenResult,
} from "firebase/auth";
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
  Menu,
  Settings,
  Compass,
  ChevronRight,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

const emptyAccommodation = {
  name: "",
  location: "",
  price: "",
  rating: "",
  label: "",
  category: "",
  description: "",
  image: "",
  isAvailable: true,
};

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "accommodations", label: "Accommodations", icon: BedDouble },
  { id: "customers", label: "Customers", icon: Users },
  { id: "messages", label: "Contact Messages", icon: MessageSquare },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "settings", label: "Settings", icon: Settings },
];

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [accommodations, setAccommodations] = useState([]);
  const [messages, setMessages] = useState([]);

  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingAccommodations, setLoadingAccommodations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);

  const [bookingError, setBookingError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSavedAccommodations, setCustomerSavedAccommodations] =
    useState([]);

  const [showAccommodationForm, setShowAccommodationForm] = useState(false);
  const [editingAccommodation, setEditingAccommodation] = useState(null);
  const [accommodationForm, setAccommodationForm] =
    useState(emptyAccommodation);

  const [savingAccommodation, setSavingAccommodation] = useState(false);

  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  const [messageSearch, setMessageSearch] = useState("");
  const [messageStatusFilter, setMessageStatusFilter] = useState("all");

  // --------------------------------------------------
  // AUTHENTICATION AND ADMIN CHECK
  // --------------------------------------------------

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setCheckingAuth(false);
        return;
      }

      try {
        const tokenResult = await getIdTokenResult(currentUser, true);
        setIsAdmin(tokenResult.claims.admin === true);
      } catch (error) {
        console.error("Admin verification failed:", error);
        setIsAdmin(false);
      }

      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // --------------------------------------------------
  // FETCH BOOKINGS
  // --------------------------------------------------

  useEffect(() => {
    if (!isAdmin) return;

    const fetchBookings = async () => {
      setLoadingBookings(true);
      setBookingError("");

      try {
        const snapshot = await getDocs(collectionGroup(db, "bookings"));

        const bookingData = snapshot.docs.map((bookingDoc) => ({
          id: bookingDoc.id,
          ...bookingDoc.data(),
          customerUid: bookingDoc.ref.parent.parent?.id,
        }));

        bookingData.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB - dateA;
        });

        setBookings(bookingData);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        setBookingError("Unable to load bookings. Check your Firestore permissions.");
      } finally {
        setLoadingBookings(false);
      }
    };

    fetchBookings();
  }, [isAdmin]);

  // --------------------------------------------------
  // FETCH CUSTOMERS
  // --------------------------------------------------

  useEffect(() => {
    if (!isAdmin) return;

    const fetchCustomers = async () => {
      setLoadingCustomers(true);

      try {
        const snapshot = await getDocs(collection(db, "users"));

        const customerData = snapshot.docs
          .map((customerDoc) => ({
            id: customerDoc.id,
            ...customerDoc.data(),
          }))
          .filter((customer) => customer.role === "customer");

        setCustomers(customerData);
      } catch (error) {
        console.error("Error fetching customers:", error);
      } finally {
        setLoadingCustomers(false);
      }
    };

    fetchCustomers();
  }, [isAdmin]);

  // --------------------------------------------------
  // FETCH ACCOMMODATIONS
  // --------------------------------------------------

  useEffect(() => {
    if (!isAdmin) return;

    const fetchAccommodations = async () => {
      setLoadingAccommodations(true);

      try {
        const snapshot = await getDocs(collection(db, "accommodations"));

        if (snapshot.empty) {
          const migratedAccommodations = [];

          for (const accommodation of originalAccommodations) {
            const newDoc = doc(collection(db, "accommodations"));

            const accommodationData = {
              ...accommodation,
              isAvailable: true,
              createdAt: serverTimestamp(),
            };

            await setDoc(newDoc, accommodationData);

            migratedAccommodations.push({
              ...accommodationData,
              id: newDoc.id,
            });
          }

          setAccommodations(migratedAccommodations);
        } else {
          setAccommodations(
            snapshot.docs.map((accommodationDoc) => ({
              id: accommodationDoc.id,
              ...accommodationDoc.data(),
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching accommodations:", error);
      } finally {
        setLoadingAccommodations(false);
      }
    };

    fetchAccommodations();
  }, [isAdmin]);

  // --------------------------------------------------
  // FETCH CONTACT MESSAGES
  // --------------------------------------------------

  useEffect(() => {
    if (!isAdmin) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);

      try {
        const snapshot = await getDocs(collection(db, "contactMessages"));

        const messageData = snapshot.docs.map((messageDoc) => ({
          id: messageDoc.id,
          ...messageDoc.data(),
        }));

        messageData.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB - dateA;
        });

        setMessages(messageData);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [isAdmin]);

  // --------------------------------------------------
  // DERIVED DATA
  // --------------------------------------------------

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  );

  const availableAccommodations = accommodations.filter(
    (accommodation) => accommodation.isAvailable !== false
  );

  const newMessagesCount = messages.filter(
    (message) => !message.status || message.status === "new"
  ).length;

  const filteredBookings = bookings.filter((booking) => {
    const search = bookingSearch.toLowerCase();

    const matchesSearch =
      (booking.accommodationName || booking.stayName || "")
        .toLowerCase()
        .includes(search) ||
      (booking.customerName || "").toLowerCase().includes(search) ||
      (booking.customerEmail || "").toLowerCase().includes(search);

    const matchesStatus =
      bookingStatusFilter === "all" ||
      booking.status === bookingStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const filteredMessages = messages.filter((message) => {
    const search = messageSearch.toLowerCase();

    const matchesSearch =
      (message.name || "").toLowerCase().includes(search) ||
      (message.email || "").toLowerCase().includes(search) ||
      (message.subject || "").toLowerCase().includes(search);

    const matchesStatus =
      messageStatusFilter === "all" ||
      (message.status || "new") === messageStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const customerBookings = selectedCustomer
    ? bookings.filter(
        (booking) => booking.customerUid === selectedCustomer.id
      )
    : [];

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const convertedDate = date?.toDate ? date.toDate() : new Date(date);

    if (Number.isNaN(convertedDate.getTime())) return "Not specified";

    return convertedDate.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getCustomerBookingCount = (customerId) =>
    bookings.filter((booking) => booking.customerUid === customerId).length;

  const getBookingName = (booking) =>
    booking.accommodationName || booking.stayName || "Accommodation";

  const getBookingCustomer = (booking) =>
    booking.customerName ||
    booking.fullName ||
    booking.customerEmail ||
    "Customer";

  // --------------------------------------------------
  // SIGN OUT
  // --------------------------------------------------

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out failed:", error);
      alert("Unable to sign out. Please try again.");
    }
  };

  // --------------------------------------------------
  // BOOKING MANAGEMENT
  // --------------------------------------------------

  const handleBookingStatus = async (booking, newStatus) => {
    if (!booking.customerUid) {
      alert("Unable to identify the customer for this booking.");
      return;
    }

    const bookingRef = doc(
      db,
      "users",
      booking.customerUid,
      "bookings",
      booking.id
    );

    try {
      if (newStatus === "cancelled") {
        await runTransaction(db, async (transaction) => {
          const bookingSnapshot = await transaction.get(bookingRef);

          if (!bookingSnapshot.exists()) {
            throw new Error("Booking no longer exists.");
          }

          const currentBooking = bookingSnapshot.data();

          const reservationRefs = (
            currentBooking.reservationIds || []
          ).map((reservationId) =>
            doc(db, "accommodationReservations", reservationId)
          );

          const reservationSnapshots = [];

          for (const reservationRef of reservationRefs) {
            reservationSnapshots.push(
              await transaction.get(reservationRef)
            );
          }

          transaction.update(bookingRef, {
            status: newStatus,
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
      } else {
        await updateDoc(bookingRef, {
          status: newStatus,
          updatedAt: serverTimestamp(),
        });
      }

      setBookings((previous) =>
        previous.map((item) =>
          item.id === booking.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      alert(`Booking ${newStatus} successfully.`);
    } catch (error) {
      console.error("Booking update failed:", error);
      alert(error.message || "Unable to update booking.");
    }
  };

  // --------------------------------------------------
  // CUSTOMER DETAILS
  // --------------------------------------------------

  const handleViewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerSavedAccommodations([]);

    try {
      const snapshot = await getDocs(
        collection(db, "users", customer.id, "savedAccommodations")
      );

      setCustomerSavedAccommodations(
        snapshot.docs.map((savedDoc) => ({
          id: savedDoc.id,
          ...savedDoc.data(),
        }))
      );
    } catch (error) {
      console.error("Unable to fetch saved accommodations:", error);
    }
  };

  // --------------------------------------------------
  // ACCOMMODATION FORM
  // --------------------------------------------------

  const handleAccommodationInput = (event) => {
    const { name, value } = event.target;

    setAccommodationForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddAccommodation = () => {
    setEditingAccommodation(null);
    setAccommodationForm(emptyAccommodation);
    setShowAccommodationForm(true);
  };

  const openEditAccommodation = (accommodation) => {
    setEditingAccommodation(accommodation);

    setAccommodationForm({
      ...emptyAccommodation,
      ...accommodation,
      price: accommodation.price ?? "",
      rating: accommodation.rating ?? "",
    });

    setShowAccommodationForm(true);
  };

  const handleSaveAccommodation = async (event) => {
    event.preventDefault();

    if (
      !accommodationForm.name.trim() ||
      !accommodationForm.location.trim() ||
      !accommodationForm.price
    ) {
      alert("Please complete all required fields.");
      return;
    }

    const price = Number(accommodationForm.price);
    const rating = Number(accommodationForm.rating || 0);

    if (price <= 0 || Number.isNaN(price)) {
      alert("Please enter a valid accommodation price.");
      return;
    }

    if (rating < 0 || rating > 5 || Number.isNaN(rating)) {
      alert("Rating must be between 0 and 5.");
      return;
    }

    setSavingAccommodation(true);

    try {
      const accommodationData = {
        ...accommodationForm,
        price,
        rating,
        isAvailable: accommodationForm.isAvailable !== false,
        updatedAt: serverTimestamp(),
      };

      if (editingAccommodation) {
        await updateDoc(
          doc(db, "accommodations", String(editingAccommodation.id)),
          accommodationData
        );

        setAccommodations((previous) =>
          previous.map((item) =>
            item.id === editingAccommodation.id
              ? { ...item, ...accommodationData }
              : item
          )
        );
      } else {
        const newDoc = await addDoc(
          collection(db, "accommodations"),
          {
            ...accommodationData,
            createdAt: serverTimestamp(),
          }
        );

        setAccommodations((previous) => [
          ...previous,
          { ...accommodationData, id: newDoc.id },
        ]);
      }

      setShowAccommodationForm(false);
      setEditingAccommodation(null);
      setAccommodationForm(emptyAccommodation);

      alert("Accommodation saved successfully.");
    } catch (error) {
      console.error("Accommodation save failed:", error);
      alert("Unable to save accommodation.");
    } finally {
      setSavingAccommodation(false);
    }
  };

  // --------------------------------------------------
  // TOGGLE ACCOMMODATION AVAILABILITY
  // --------------------------------------------------

  const handleToggleAvailability = async (accommodation) => {
    const newAvailability = accommodation.isAvailable === false;

    try {
      await updateDoc(
        doc(db, "accommodations", String(accommodation.id)),
        {
          isAvailable: newAvailability,
          updatedAt: serverTimestamp(),
        }
      );

      setAccommodations((previous) =>
        previous.map((item) =>
          item.id === accommodation.id
            ? { ...item, isAvailable: newAvailability }
            : item
        )
      );
    } catch (error) {
      console.error("Availability update failed:", error);
      alert("Unable to update availability.");
    }
  };

  // --------------------------------------------------
  // DELETE ACCOMMODATION
  // --------------------------------------------------

  const handleDeleteAccommodation = async (accommodation) => {
    const hasActiveBooking = bookings.some(
      (booking) =>
        String(booking.accommodationId) === String(accommodation.id) &&
        ["pending", "confirmed"].includes(booking.status)
    );

    if (loadingBookings || bookingError) {
      alert("Please wait until booking information has loaded.");
      return;
    }

    if (hasActiveBooking) {
      alert(
        "This accommodation has pending or confirmed bookings and cannot be deleted."
      );
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete ${accommodation.name}?`
      )
    ) {
      return;
    }

    try {
      await deleteDoc(
        doc(db, "accommodations", String(accommodation.id))
      );

      setAccommodations((previous) =>
        previous.filter((item) => item.id !== accommodation.id)
      );

      alert("Accommodation deleted successfully.");
    } catch (error) {
      console.error("Accommodation deletion failed:", error);
      alert("Unable to delete accommodation.");
    }
  };

  // --------------------------------------------------
  // CONTACT MESSAGE MANAGEMENT
  // --------------------------------------------------

  const handleMessageStatus = async (message, status) => {
    try {
      await updateDoc(doc(db, "contactMessages", message.id), {
        status,
        updatedAt: serverTimestamp(),
      });

      setMessages((previous) =>
        previous.map((item) =>
          item.id === message.id ? { ...item, status } : item
        )
      );
    } catch (error) {
      console.error("Message update failed:", error);
      alert("Unable to update message.");
    }
  };

  const handleDeleteMessage = async (message) => {
    if (!window.confirm("Delete this contact message?")) return;

    try {
      await deleteDoc(doc(db, "contactMessages", message.id));

      setMessages((previous) =>
        previous.filter((item) => item.id !== message.id)
      );
    } catch (error) {
      console.error("Message deletion failed:", error);
      alert("Unable to delete message.");
    }
  };

  // --------------------------------------------------
  // SIDEBAR NAVIGATION
  // --------------------------------------------------

  const navigateSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  const activeNavigation = navigation.find(
    (item) => item.id === activeSection
  );

  // --------------------------------------------------
  // LOADING AND ACCESS CONTROL
  // --------------------------------------------------

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f9f6]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#00515A] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Verifying administrator access...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  // --------------------------------------------------
  // REUSABLE UI
  // --------------------------------------------------

  const StatCard = ({ title, value, icon: Icon, description }) => (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-3xl font-bold text-[#173e34] mt-1">
            {value}
          </h3>
        </div>

        <div className="w-12 h-12 rounded-xl bg-[#e9f2ef] text-[#00515A] flex items-center justify-center">
          <Icon size={23} />
        </div>
      </div>

      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );

  const SectionHeading = ({ title, description, action }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold text-[#173e34]">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>

      {action}
    </div>
  );

  // --------------------------------------------------
  // MAIN DASHBOARD
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#f7f9f6] flex">
      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-[#073f3c] text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* SIDEBAR BRAND */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Compass size={25} className="text-[#00515A]" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">ExploreKE</h1>
              <p className="text-xs text-white/60">Administration</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 px-4 py-7 overflow-y-auto">
          <p className="px-3 mb-4 text-[11px] font-semibold tracking-[0.15em] text-white/45 uppercase">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-white text-[#00515A] shadow-md"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />

                  <span className="flex-1 text-left">{item.label}</span>

                  {item.id === "messages" && newMessagesCount > 0 && (
                    <span
                      className={`min-w-6 h-6 px-1 rounded-full flex items-center justify-center text-xs font-bold ${
                        active
                          ? "bg-[#00515A] text-white"
                          : "bg-[#d97843] text-white"
                      }`}
                    >
                      {newMessagesCount}
                    </span>
                  )}

                  {item.id === "bookings" &&
                    pendingBookings.length > 0 && (
                      <span className="min-w-6 h-6 px-1 rounded-full bg-[#d97843] text-white flex items-center justify-center text-xs font-bold">
                        {pendingBookings.length}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>

          <div className="mt-10">
            <p className="px-3 mb-4 text-[11px] font-semibold tracking-[0.15em] text-white/45 uppercase">
              Website
            </p>

            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition"
            >
              <Home size={19} />
              <span>Visit Website</span>
              <ChevronRight size={16} className="ml-auto" />
            </Link>
          </div>
        </div>

        {/* SIDEBAR USER */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
              <UserCircle size={25} />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">
                Administrator
              </p>
              <p className="text-xs text-white/55 truncate">
                {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 mt-2 rounded-xl text-sm text-white/75 hover:bg-red-500/20 hover:text-white transition"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">
        {/* TOP HEADER */}
        <header className="h-20 bg-white border-b border-gray-100 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#173e34] hover:bg-gray-100"
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="text-lg sm:text-xl font-bold text-[#173e34]">
                {activeNavigation?.label || "Overview"}
              </h1>

              <p className="hidden sm:block text-xs text-gray-500">
                ExploreKE Administration Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-[#173e34]">
                Administrator
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>

            <div className="w-10 h-10 rounded-full bg-[#e9f2ef] text-[#00515A] flex items-center justify-center">
              <UserCircle size={23} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-4 sm:p-8 max-w-[1600px] mx-auto">
          {/* OVERVIEW */}
          {activeSection === "overview" && (
            <div className="space-y-8">
              <div className="bg-gradient-to-r from-[#00515A] to-[#173e34] rounded-2xl p-6 sm:p-8 text-white">
                <p className="text-sm text-white/70 mb-2">
                  Welcome back
                </p>

                <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                  ExploreKE Admin Dashboard
                </h2>

                <p className="text-sm text-white/75 max-w-xl">
                  Manage your accommodations, customers, bookings, and
                  customer enquiries from one place.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard
                  title="Total Bookings"
                  value={bookings.length}
                  icon={CalendarCheck}
                  description="All customer reservations"
                />

                <StatCard
                  title="Pending Bookings"
                  value={pendingBookings.length}
                  icon={Clock}
                  description="Reservations awaiting action"
                />

                <StatCard
                  title="Customers"
                  value={customers.length}
                  icon={Users}
                  description="Registered customers"
                />

                <StatCard
                  title="Accommodations"
                  value={availableAccommodations.length}
                  icon={BedDouble}
                  description="Currently available properties"
                />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* RECENT BOOKINGS */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="font-bold text-[#173e34]">
                        Recent Bookings
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Latest customer reservations
                      </p>
                    </div>

                    <button
                      onClick={() => navigateSection("bookings")}
                      className="text-sm text-[#00515A] font-semibold hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  {loadingBookings ? (
                    <p className="text-sm text-gray-500">Loading bookings...</p>
                  ) : bookings.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No bookings available yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {bookings.slice(0, 5).map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4 last:border-0"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#173e34] truncate">
                              {getBookingName(booking)}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {getBookingCustomer(booking)}
                            </p>
                          </div>

                          <span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">
                            {booking.status || "pending"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* QUICK ACTIONS */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <h3 className="font-bold text-[#173e34] mb-1">
                    Quick Actions
                  </h3>

                  <p className="text-xs text-gray-500 mb-5">
                    Quickly access important management tools.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={openAddAccommodation}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#f2f7f4] hover:bg-[#e6f0eb] text-left transition"
                    >
                      <Plus className="text-[#00515A]" />
                      <span className="text-sm font-semibold text-[#173e34]">
                        Add Accommodation
                      </span>
                    </button>

                    <button
                      onClick={() => navigateSection("bookings")}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#f2f7f4] hover:bg-[#e6f0eb] text-left transition"
                    >
                      <CalendarCheck className="text-[#00515A]" />
                      <span className="text-sm font-semibold text-[#173e34]">
                        Manage Bookings
                      </span>
                    </button>

                    <button
                      onClick={() => navigateSection("customers")}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#f2f7f4] hover:bg-[#e6f0eb] text-left transition"
                    >
                      <Users className="text-[#00515A]" />
                      <span className="text-sm font-semibold text-[#173e34]">
                        View Customers
                      </span>
                    </button>

                    <button
                      onClick={() => navigateSection("messages")}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#f2f7f4] hover:bg-[#e6f0eb] text-left transition"
                    >
                      <Mail className="text-[#00515A]" />
                      <span className="text-sm font-semibold text-[#173e34]">
                        Contact Messages
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* SUMMARY */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h3 className="font-bold text-[#173e34] mb-5">
                  Platform Summary
                </h3>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  <div>
                    <p className="text-sm text-gray-500">Confirmed</p>
                    <p className="text-2xl font-bold text-green-700 mt-1">
                      {confirmedBookings.length}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Cancelled</p>
                    <p className="text-2xl font-bold text-red-600 mt-1">
                      {cancelledBookings.length}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">New Messages</p>
                    <p className="text-2xl font-bold text-[#00515A] mt-1">
                      {newMessagesCount}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Properties</p>
                    <p className="text-2xl font-bold text-[#00515A] mt-1">
                      {accommodations.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ACCOMMODATIONS */}
          {activeSection === "accommodations" && (
            <div>
              <SectionHeading
                title="Accommodation Management"
                description="Add, edit, update availability, and remove properties."
                action={
                  <button
                    onClick={openAddAccommodation}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-[#00515A] text-white rounded-xl text-sm font-semibold hover:bg-[#073f3c] transition"
                  >
                    <Plus size={18} />
                    Add Accommodation
                  </button>
                }
              />

              {loadingAccommodations ? (
                <p className="text-gray-500">Loading accommodations...</p>
              ) : accommodations.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center">
                  <BedDouble size={35} className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-500">No accommodations found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {accommodations.map((accommodation) => (
                    <div
                      key={accommodation.id}
                      className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
                    >
                      <div className="h-48 bg-[#e9f2ef] relative">
                        {accommodation.image ? (
                          <img
                            src={accommodation.image}
                            alt={accommodation.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BedDouble size={40} className="text-[#00515A]" />
                          </div>
                        )}

                        <span
                          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${
                            accommodation.isAvailable === false
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {accommodation.isAvailable === false
                            ? "Unavailable"
                            : "Available"}
                        </span>
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-[#173e34]">
                              {accommodation.name}
                            </h3>

                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <MapPin size={14} />
                              {accommodation.location}
                            </p>
                          </div>

                          <span className="text-sm font-bold text-[#00515A]">
                            ★ {accommodation.rating || "—"}
                          </span>
                        </div>

                        <p className="text-lg font-bold text-[#173e34] mt-4">
                          KES {Number(accommodation.price || 0).toLocaleString()}
                          <span className="text-xs font-normal text-gray-500">
                            {" "}
                            / night
                          </span>
                        </p>

                        <p className="text-xs text-gray-500 mt-2">
                          {accommodation.category || accommodation.label || "Accommodation"}
                        </p>

                        <div className="grid grid-cols-3 gap-2 mt-5">
                          <button
                            onClick={() =>
                              openEditAccommodation(accommodation)
                            }
                            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleToggleAvailability(accommodation)
                            }
                            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100"
                          >
                            {accommodation.isAvailable === false ? (
                              <Eye size={14} />
                            ) : (
                              <EyeOff size={14} />
                            )}
                            Status
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteAccommodation(accommodation)
                            }
                            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS */}
          {activeSection === "customers" && (
            <div>
              <SectionHeading
                title="Customer Management"
                description="View registered customers and their activity."
              />

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loadingCustomers ? (
                  <p className="p-6 text-gray-500">Loading customers...</p>
                ) : customers.length === 0 ? (
                  <p className="p-6 text-gray-500">No customers found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#f5f8f6] text-gray-600">
                        <tr>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Email</th>
                          <th className="p-4">Bookings</th>
                          <th className="p-4">Joined</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {customers.map((customer) => (
                          <tr
                            key={customer.id}
                            className="border-t border-gray-100"
                          >
                            <td className="p-4 font-semibold text-[#173e34]">
                              {customer.fullName || "Customer"}
                            </td>

                            <td className="p-4 text-gray-500">
                              {customer.email}
                            </td>

                            <td className="p-4">
                              {getCustomerBookingCount(customer.id)}
                            </td>

                            <td className="p-4 text-gray-500">
                              {formatDate(customer.createdAt)}
                            </td>

                            <td className="p-4">
                              <button
                                onClick={() => handleViewCustomer(customer)}
                                className="flex items-center gap-2 text-[#00515A] font-semibold hover:underline"
                              >
                                <Eye size={16} />
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CONTACT MESSAGES */}
          {activeSection === "messages" && (
            <div>
              <SectionHeading
                title="Contact Messages"
                description="Read and manage enquiries sent through your website."
              />

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={messageSearch}
                      onChange={(event) => setMessageSearch(event.target.value)}
                      placeholder="Search messages..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    />
                  </div>

                  <select
                    value={messageStatusFilter}
                    onChange={(event) =>
                      setMessageStatusFilter(event.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none"
                  >
                    <option value="all">All Messages</option>
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>

              {loadingMessages ? (
                <p className="text-gray-500">Loading messages...</p>
              ) : filteredMessages.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center">
                  <Mail size={35} className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-500">No messages found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-[#173e34]">
                              {message.subject || "Website enquiry"}
                            </h3>

                            <span className="text-xs px-3 py-1 rounded-full bg-[#e9f2ef] text-[#00515A] capitalize">
                              {message.status || "new"}
                            </span>
                          </div>

                          <p className="text-sm text-gray-600 mt-2">
                            From: {message.name || "Unknown"} (
                            {message.email || "No email"})
                          </p>

                          <p className="text-sm text-gray-700 mt-4 whitespace-pre-wrap">
                            {message.message || message.content || "No message content."}
                          </p>

                          <p className="text-xs text-gray-400 mt-4">
                            Received: {formatDate(message.createdAt)}
                          </p>
                        </div>

                        <div className="flex sm:flex-col gap-2">
                          <select
                            value={message.status || "new"}
                            onChange={(event) =>
                              handleMessageStatus(
                                message,
                                event.target.value
                              )
                            }
                            className="text-xs border border-gray-200 rounded-lg p-2"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="resolved">Resolved</option>
                          </select>

                          <button
                            onClick={() => handleDeleteMessage(message)}
                            className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BOOKINGS */}
          {activeSection === "bookings" && (
            <div>
              <SectionHeading
                title="Booking Management"
                description="Review reservations and manage their status."
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <StatCard
                  title="Pending"
                  value={pendingBookings.length}
                  icon={Clock}
                  description="Awaiting confirmation"
                />

                <StatCard
                  title="Confirmed"
                  value={confirmedBookings.length}
                  icon={CheckCircle}
                  description="Successfully confirmed"
                />

                <StatCard
                  title="Cancelled"
                  value={cancelledBookings.length}
                  icon={AlertCircle}
                  description="Cancelled reservations"
                />
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={bookingSearch}
                      onChange={(event) => setBookingSearch(event.target.value)}
                      placeholder="Search bookings..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    />
                  </div>

                  <select
                    value={bookingStatusFilter}
                    onChange={(event) =>
                      setBookingStatusFilter(event.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none"
                  >
                    <option value="all">All Bookings</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {loadingBookings ? (
                <p className="text-gray-500">Loading bookings...</p>
              ) : bookingError ? (
                <div className="bg-red-50 text-red-700 rounded-xl p-4">
                  {bookingError}
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center">
                  <CalendarDays
                    size={35}
                    className="mx-auto text-gray-400 mb-3"
                  />
                  <p className="text-gray-500">No bookings found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h3 className="font-bold text-[#173e34]">
                              {getBookingName(booking)}
                            </h3>

                            <span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">
                              {booking.status || "pending"}
                            </span>
                          </div>

                          <p className="text-sm text-gray-600 mt-2">
                            Customer: {getBookingCustomer(booking)}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            {booking.customerEmail || ""}
                          </p>

                          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <CalendarDays size={14} />
                              Check-in: {formatDate(booking.checkIn)}
                            </span>

                            <span className="flex items-center gap-1">
                              <CalendarDays size={14} />
                              Check-out: {formatDate(booking.checkOut)}
                            </span>

                            <span className="flex items-center gap-1">
                              <Users size={14} />
                              {booking.guests || booking.numberOfGuests || 1} guests
                            </span>
                          </div>

                          <p className="font-bold text-[#00515A] mt-4">
                            KES{" "}
                            {Number(
                              booking.totalPrice || booking.total || 0
                            ).toLocaleString()}
                          </p>
                        </div>

                        {booking.status === "pending" && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() =>
                                handleBookingStatus(booking, "confirmed")
                              }
                              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-50 text-green-700 text-sm font-semibold hover:bg-green-100"
                            >
                              <CheckCircle size={16} />
                              Confirm
                            </button>

                            <button
                              onClick={() =>
                                handleBookingStatus(booking, "cancelled")
                              }
                              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100"
                            >
                              <X size={16} />
                              Reject
                            </button>
                          </div>
                        )}

                        {booking.status === "confirmed" && (
                          <span className="text-sm font-semibold text-green-700">
                            <CheckCircle size={16} className="inline mr-1" />
                            Confirmed
                          </span>
                        )}

                        {booking.status === "cancelled" && (
                          <span className="text-sm font-semibold text-red-600">
                            <X size={16} className="inline mr-1" />
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {activeSection === "settings" && (
            <div>
              <SectionHeading
                title="Administrator Settings"
                description="Manage your administrator account and access."
              />

              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm max-w-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-[#e9f2ef] text-[#00515A] flex items-center justify-center">
                    <UserCircle size={36} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#173e34]">
                      Administrator Account
                    </h3>
                    <p className="text-sm text-gray-500">
                      ExploreKE platform administrator
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#f7f9f6]">
                    <p className="text-xs text-gray-500 mb-1">
                      Email Address
                    </p>
                    <p className="text-sm font-semibold text-[#173e34]">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#f7f9f6]">
                    <p className="text-xs text-gray-500 mb-1">
                      Account ID
                    </p>
                    <p className="text-sm font-semibold text-[#173e34] break-all">
                      {user.uid}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-green-50">
                    <p className="text-xs text-green-700 mb-1">
                      Account Status
                    </p>
                    <p className="text-sm font-semibold text-green-800">
                      Administrator access verified
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-7">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100"
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>

                  <Link
                    to="/"
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00515A] text-white text-sm font-semibold hover:bg-[#073f3c]"
                  >
                    <Home size={17} />
                    Return to Website
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ACCOMMODATION ADD / EDIT MODAL */}
      {showAccommodationForm && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-[#173e34]">
                  {editingAccommodation
                    ? "Edit Accommodation"
                    : "Add Accommodation"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Enter the property details below.
                </p>
              </div>

              <button
                onClick={() => setShowAccommodationForm(false)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSaveAccommodation} className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Accommodation Name *
                  </label>

                  <input
                    name="name"
                    value={accommodationForm.name}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="Property name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location *
                  </label>

                  <input
                    name="location"
                    value={accommodationForm.location}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="e.g. Diani Beach, Kwale"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price per Night (KES) *
                  </label>

                  <input
                    type="number"
                    min="1"
                    name="price"
                    value={accommodationForm.price}
                    onChange={handleAccommodationInput}
                    required
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="18500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating (0–5)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    name="rating"
                    value={accommodationForm.rating}
                    onChange={handleAccommodationInput}
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="4.8"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>

                  <input
                    name="category"
                    value={accommodationForm.category}
                    onChange={handleAccommodationInput}
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="Beach Villa"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Label
                  </label>

                  <input
                    name="label"
                    value={accommodationForm.label}
                    onChange={handleAccommodationInput}
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="Popular choice"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL
                  </label>

                  <input
                    name="image"
                    value={accommodationForm.image}
                    onChange={handleAccommodationInput}
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20"
                    placeholder="/images/property.jpg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={accommodationForm.description}
                    onChange={handleAccommodationInput}
                    rows={4}
                    className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#00515A]/20 resize-none"
                    placeholder="Describe this accommodation..."
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 mt-5 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={accommodationForm.isAvailable !== false}
                  onChange={(event) =>
                    setAccommodationForm((previous) => ({
                      ...previous,
                      isAvailable: event.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#00515A]"
                />
                Accommodation is available for booking
              </label>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => setShowAccommodationForm(false)}
                  className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingAccommodation}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#00515A] text-white text-sm font-semibold hover:bg-[#073f3c] disabled:opacity-60"
                >
                  <Save size={17} />
                  {savingAccommodation
                    ? "Saving..."
                    : editingAccommodation
                      ? "Save Changes"
                      : "Add Accommodation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-[#173e34]">
                  Customer Details
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Customer profile and activity
                </p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={21} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#e9f2ef] text-[#00515A] flex items-center justify-center">
                  <UserCircle size={32} />
                </div>

                <div>
                  <h3 className="font-bold text-[#173e34]">
                    {selectedCustomer.fullName || "Customer"}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {selectedCustomer.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#f7f9f6] rounded-xl p-4">
                  <p className="text-xs text-gray-500">Total Bookings</p>
                  <p className="text-2xl font-bold text-[#173e34] mt-1">
                    {customerBookings.length}
                  </p>
                </div>

                <div className="bg-[#f7f9f6] rounded-xl p-4">
                  <p className="text-xs text-gray-500">Saved Accommodations</p>
                  <p className="text-2xl font-bold text-[#173e34] mt-1">
                    {customerSavedAccommodations.length}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#173e34] mb-3">
                  Booking History
                </h3>

                {customerBookings.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    This customer has no bookings.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {customerBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="p-4 rounded-xl border border-gray-100"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-semibold text-sm text-[#173e34]">
                            {getBookingName(booking)}
                          </p>

                          <span className="text-xs capitalize text-gray-500">
                            {booking.status}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                          {formatDate(booking.checkIn)} –{" "}
                          {formatDate(booking.checkOut)}
                        </p>

                        <p className="text-sm font-semibold text-[#00515A] mt-2">
                          KES{" "}
                          {Number(
                            booking.totalPrice || booking.total || 0
                          ).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-bold text-[#173e34] mb-3">
                  Saved Accommodations
                </h3>

                {customerSavedAccommodations.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No saved accommodations.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {customerSavedAccommodations.map((saved) => (
                      <div
                        key={saved.id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-gray-100"
                      >
                        <div className="w-10 h-10 rounded-lg bg-[#e9f2ef] flex items-center justify-center text-[#00515A]">
                          <Heart size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#173e34]">
                            {saved.name ||
                              saved.accommodationName ||
                              "Saved accommodation"}
                          </p>

                          <p className="text-xs text-gray-500">
                            {saved.location || ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="w-full py-3 rounded-xl bg-[#00515A] text-white text-sm font-semibold hover:bg-[#073f3c]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;