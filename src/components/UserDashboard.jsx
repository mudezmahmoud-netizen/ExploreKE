import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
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
} from "lucide-react";

function UserDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
        {/* Top Navigation */}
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

        {/* Dashboard Sections */}
        <div className="p-5 sm:p-8">
          {activeSection === "Overview" && (
            <>
              {/* Welcome */}
              <div className="mb-8 rounded-2xl bg-[#00515A] p-6 text-white sm:p-8">
                <p className="text-sm text-white/80">
                  Welcome to your dashboard
                </p>

                <h2 className="mt-2 font-serif text-3xl font-bold">
                  Hello, {displayName}!
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
                  Your next Kenyan adventure starts here. Explore destinations,
                  save your favourites, and keep track of your bookings.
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
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    title: "Saved Destinations",
                    value: "0",
                    icon: Heart,
                  },
                  {
                    title: "My Bookings",
                    value: "0",
                    icon: CalendarCheck,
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

                <div className="grid gap-5 md:grid-cols-2">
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
                </div>
              </div>
            </>
          )}

          {activeSection === "Saved Destinations" && (
            <div className="rounded-xl border border-[#DEE3E3] bg-white p-8 text-center">
              <Heart size={40} className="mx-auto text-[#A23E18]" />

              <h2 className="mt-4 font-serif text-2xl font-bold">
                Your saved destinations
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                You haven't saved any destinations yet. Explore Kenya and start
                creating your travel wishlist.
              </p>

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
              >
                Explore destinations
                <ArrowRight size={17} />
              </Link>
            </div>
          )}

          {activeSection === "My Bookings" && (
            <div className="rounded-xl border border-[#DEE3E3] bg-white p-8 text-center">
              <CalendarCheck size={40} className="mx-auto text-[#00515A]" />

              <h2 className="mt-4 font-serif text-2xl font-bold">
                Your bookings
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                You don't have any bookings yet. Your travel reservations will
                appear here.
              </p>

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#00515A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F6B75]"
              >
                Start exploring
                <ArrowRight size={17} />
              </Link>
            </div>
          )}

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
