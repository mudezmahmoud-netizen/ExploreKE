import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { X, CalendarDays, Users, MapPin } from "lucide-react";

function BookingForm({ stay, onClose }) {
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const nights =
    checkIn && checkOut
      ? Math.ceil(
          (new Date(`${checkOut}T00:00:00`) - new Date(`${checkIn}T00:00:00`)) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

  const displayPrice = Number(stay.price) || 0;
  const totalPrice = nights > 0 ? nights * displayPrice : 0;

  const handleBooking = async (event) => {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user) {
      alert("Please log in before making a booking.");
      navigate("/login");
      return;
    }

    if (stay.isAvailable === false) {
      setError("This accommodation is currently unavailable.");
      return;
    }

    if (!checkIn || !checkOut || nights <= 0) {
      setError("Check-out must be after check-in.");
      return;
    }

    if (checkIn < today) {
      setError("Check-in cannot be in the past.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Get the latest accommodation details from Firestore
      const accommodationRef = doc(db, "accommodations", String(stay.id));

      const accommodationSnapshot = await getDoc(accommodationRef);

      // Ensure the accommodation still exists
      if (!accommodationSnapshot.exists()) {
        setError(
          "This accommodation is no longer available. Please refresh the page.",
        );
        return;
      }

      const latestStay = accommodationSnapshot.data();

      // Check the latest availability
      if (latestStay.isAvailable === false) {
        setError(
          "Sorry, this accommodation is currently unavailable for booking.",
        );
        return;
      }

      // Use the latest price stored in Firestore
      const latestPrice = Number(latestStay.price);

      if (!Number.isFinite(latestPrice) || latestPrice < 0) {
        setError("The accommodation price is currently invalid.");
        return;
      }

      const latestTotalPrice = nights * latestPrice;

      // Save booking under the customer's account
      await addDoc(collection(db, "users", user.uid, "bookings"), {
        userId: user.uid,
        accommodationId: String(stay.id),
        accommodationName: latestStay.name || stay.name,
        location: latestStay.location || stay.location,
        image: latestStay.image || stay.image || "",
        pricePerNight: latestPrice,
        checkIn,
        checkOut,
        guests: Number(guests),
        nights,
        totalPrice: latestTotalPrice,
        currency: "KES",
        status: "pending",
        createdAt: serverTimestamp(),
      });

      alert("Your booking request has been submitted!");

      onClose();
      navigate("/dashboard");
    } catch (error) {
      console.error("Booking error:", error);
      setError("Unable to submit your booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        <span className="text-xs font-bold uppercase tracking-widest text-[#a36d45]">
          ExploreKE Reservations
        </span>

        <h2 className="mt-2 pr-8 font-serif text-2xl font-semibold text-[#243a30]">
          Book your stay
        </h2>

        <div className="mt-5 rounded-xl bg-[#f5f8f5] p-4">
          <h3 className="font-semibold text-[#075f54]">{stay.name}</h3>

          <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
            <MapPin size={14} />
            {stay.location}
          </p>

          <p className="mt-3 font-bold text-[#243a30]">
            KSh {displayPrice.toLocaleString("en-KE")}
            <span className="ml-1 text-xs font-normal text-gray-500">
              / night
            </span>
          </p>
        </div>

        <form onSubmit={handleBooking} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Check-in
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  type="date"
                  required
                  min={today}
                  value={checkIn}
                  onChange={(event) => {
                    setCheckIn(event.target.value);

                    if (checkOut && event.target.value >= checkOut) {
                      setCheckOut("");
                    }
                  }}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-2 text-sm outline-none focus:border-[#075f54]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Check-out
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  type="date"
                  required
                  min={checkIn ? checkIn : today}
                  value={checkOut}
                  onChange={(event) => setCheckOut(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-2 text-sm outline-none focus:border-[#075f54]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Number of guests
            </label>

            <div className="relative">
              <Users
                size={17}
                className="absolute left-3 top-3 text-gray-400"
              />

              <select
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#075f54]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {nights > 0 && (
            <div className="rounded-xl border border-[#e4eae5] bg-[#f8faf8] p-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>
                  {nights} {nights === 1 ? "night" : "nights"} × KSh{" "}
                  {displayPrice.toLocaleString("en-KE")}
                </span>

                <span>KSh {totalPrice.toLocaleString("en-KE")}</span>
              </div>

              <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 font-bold text-[#075f54]">
                <span>Estimated total</span>

                <span>KSh {totalPrice.toLocaleString("en-KE")}</span>
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || nights <= 0 || stay.isAvailable === false}
            className="w-full rounded-lg bg-[#075f54] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064c44] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Submitting..."
              : stay.isAvailable === false
                ? "Currently unavailable"
                : "Confirm booking"}
          </button>

          <p className="text-center text-xs text-gray-400">
            Your booking will be submitted with pending status.
          </p>
        </form>
      </div>
    </div>
  );
}

export default BookingForm;
