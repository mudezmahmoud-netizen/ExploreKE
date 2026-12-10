import { Routes, Route } from "react-router-dom";

import Login from "./components/Login";
import About from "./components/About";
import Contact from "./components/Contact";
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
import AIAssistant from "./components/AIAssistant";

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
  return (
    <div className="min-h-screen bg-[#f7f9f6] text-[#173e34]">
      <Navbar />

      <main>
        <Routes>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />

          <Route path="/dashboard" element={<UserDashboard />} />

          <Route path="/ai-assistant" element={<AIAssistant />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/register" element={<Register />} />

          <Route path="/login" element={<Login />} />

          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route
            path="*"
            element={
              <h1 className="p-10 text-center text-2xl">Page not found</h1>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
