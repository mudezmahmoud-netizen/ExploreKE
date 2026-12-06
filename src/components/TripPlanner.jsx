import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Compass,
  Share2,
  CheckCircle2,
} from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function TripPlanner() {
  const [destination, setDestination] = useState("Diani Beach");
  const [duration, setDuration] = useState("3 days");
  const [travelDate, setTravelDate] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const createTrip = async (e) => {
    e.preventDefault();

    if (!destination || !duration || !travelDate) {
      setMessage("Please complete all trip details.");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      setMessage("Please log in to save your trip.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await addDoc(collection(db, "users", user.uid, "plannedTrips"), {
        destination,
        duration,
        travelDate,
        status: "Draft",
        createdAt: serverTimestamp(),
      });

      setMessage("Your trip idea has been saved successfully!");
    } catch (error) {
      console.error("Error saving trip:", error);
      setMessage("Unable to save your trip. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="planner"
      className="border-t border-[#e0eae2] bg-[#edf5ef] px-5 py-12 md:px-8"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 rounded-2xl border border-[#dce9df] bg-[#f0f7f2] p-6 md:grid-cols-[1fr_1.3fr] md:p-8">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#a36d45]">
            Trip Planner
          </span>

          <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#263b30] sm:text-4xl">
            Build your Kenyan itinerary
            <br className="hidden lg:block" />
            without leaving the page.
          </h2>

          <p className="mt-3 max-w-md text-xs leading-6 text-[#78867e]">
            Combine stays and local experiences into one seamless trip. Save
            your favourites, set your travel dates and create a personalised
            plan.
          </p>

          <form onSubmit={createTrip} className="mt-5">
            <div className="flex flex-wrap gap-2">
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="rounded-full border border-[#dce6dd] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#075f54]"
              >
                <option>Diani Beach</option>
                <option>Lamu Archipelago</option>
                <option>Maasai Mara</option>
                <option>Lake Naivasha</option>
                <option>Mount Kenya</option>
              </select>

              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="rounded-full border border-[#dce6dd] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#075f54]"
              >
                <option>2 days</option>
                <option>3 days</option>
                <option>4 days</option>
                <option>5 days</option>
                <option>1 week</option>
              </select>
            </div>

            <div className="mt-3 max-w-xs">
              <label className="mb-2 block text-xs font-semibold text-[#52675a]">
                When would you like to travel?
              </label>

              <input
                type="date"
                value={travelDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full rounded-full border border-[#dce6dd] bg-white px-4 py-2.5 text-xs text-[#52675a] outline-none focus:border-[#075f54]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#b85c38] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#974729] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Compass size={15} />
              {saving ? "Saving..." : "Start my itinerary"}
              <ArrowRight size={15} />
            </button>

            {message && (
              <p className="mt-3 flex items-center gap-2 text-xs text-[#075f54]">
                <CheckCircle2 size={15} />
                {message}
              </p>
            )}
          </form>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e1e9e2] bg-white p-4">
            <CalendarDays size={19} className="text-[#075f54]" />
            <p className="mt-4 text-[10px] font-semibold text-[#a0aaa2]">
              STEP 01
            </p>
            <h3 className="mt-2 font-serif text-base font-semibold text-[#263b30]">
              Pick travel window
            </h3>
            <p className="mt-2 text-[11px] leading-5 text-[#89948c]">
              Choose your dates and decide how long you want to explore.
            </p>
          </div>

          <div className="rounded-xl border border-[#e1e9e2] bg-white p-4">
            <Compass size={19} className="text-[#075f54]" />
            <p className="mt-4 text-[10px] font-semibold text-[#a0aaa2]">
              STEP 02
            </p>
            <h3 className="mt-2 font-serif text-base font-semibold text-[#263b30]">
              Pick stays & tours
            </h3>
            <p className="mt-2 text-[11px] leading-5 text-[#89948c]">
              Save stays and local tours that match your travel style.
            </p>
          </div>

          <div className="rounded-xl border border-[#e1e9e2] bg-white p-4">
            <Share2 size={19} className="text-[#075f54]" />
            <p className="mt-4 text-[10px] font-semibold text-[#a0aaa2]">
              STEP 03
            </p>
            <h3 className="mt-2 font-serif text-base font-semibold text-[#263b30]">
              Share your plan
            </h3>
            <p className="mt-2 text-[11px] leading-5 text-[#89948c]">
              Build your own plan and share it with friends.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TripPlanner;
