import { Routes, Route, useLocation } from "react-router-dom";

import Contact from "./components/Contact";
import Login from "./components/Login";
import About from "./components/About";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Accommodation from "./components/Accommodation";
import Activities from "./components/Activities";
import TripPlanner from "./components/TripPlanner";
import Footer from "./components/Footer";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";

function Home() {
  return (
    <>
      <Hero />
      <Accommodation />
      <Activities />
      <TripPlanner />
    </>
  );
}

function App() {
  const location = useLocation();

  // Routes with their own navigation or dashboard layout
  const hideNavbar = [
    "/login",
    "/register",
    "/forgot-password",
    "/dashboard",
    "/admin-dashboard",
  ].includes(location.pathname);

  return (
    <div className="min-h-screen bg-[#f7f9f6] text-[#173e34]">
      {!hideNavbar && <Navbar />}

      <main>
        <Routes>
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route
            path="*"
            element={
              <h1 className="p-10 text-center text-2xl">Page not found</h1>
            }
          />
        </Routes>
      </main>

      {!hideNavbar && <Footer />}
    </div>
  );
}

export default App;
