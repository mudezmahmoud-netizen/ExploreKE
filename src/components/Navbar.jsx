import { Link, useLocation } from "react-router-dom";
import { Compass, Heart, Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const goToSection = (section) => {
    setMenuOpen(false);

    if (location.pathname === "/") {
      document.getElementById(section)?.scrollIntoView({
        behavior: "smooth",
      });
    } else {
      window.location.href = `/#${section}`;
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8eee9] bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[66px] max-w-[1440px] items-center justify-between px-5 md:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#075f54] text-white">
            <Compass size={21} />
          </span>
          <span className="font-serif text-xl font-bold text-[#173e34]">
            ExploreKE
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <button
            onClick={() => goToSection("destinations")}
            className="nav-link"
          >
            Destinations
          </button>
          <button
            onClick={() => goToSection("activities")}
            className="nav-link"
          >
            Activities
          </button>
          <button
            onClick={() => goToSection("accommodation")}
            className="nav-link"
          >
            Stays
          </button>
          <button onClick={() => goToSection("planner")} className="nav-link">
            Trip Planner
          </button>
          <Link to="/about" className="nav-link">
            About
          </Link>
          <Link to="/contact" className="nav-link">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-4 sm:flex">
          <Link
            to="/saved"
            className="flex items-center gap-1.5 text-sm text-[#52645a] hover:text-[#075f54]"
          >
            <Heart size={16} />
            Saved
          </Link>

          <Link
            to="/login"
            className="text-sm font-medium text-[#52645a] hover:text-[#075f54]"
          >
            Login
          </Link>

          <button
            onClick={() => goToSection("planner")}
            className="rounded-full bg-[#075f54] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#064b43]"
          >
            Plan a trip
          </button>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-[#075f54] md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-4 border-t border-gray-100 bg-white px-6 py-5 md:hidden">
          <button onClick={() => goToSection("destinations")}>
            Destinations
          </button>
          <button onClick={() => goToSection("activities")}>Activities</button>
          <button onClick={() => goToSection("accommodation")}>Stays</button>
          <button onClick={() => goToSection("planner")}>Trip Planner</button>
          <Link to="/about" onClick={() => setMenuOpen(false)}>
            About
          </Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)}>
            Contact
          </Link>
          <Link to="/saved" onClick={() => setMenuOpen(false)}>
            Saved Places
          </Link>
          <Link to="/login" onClick={() => setMenuOpen(false)}>
            Login
          </Link>
          <button
            onClick={() => goToSection("planner")}
            className="rounded-full bg-[#075f54] px-5 py-3 text-center text-white"
          >
            Plan a trip
          </button>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
