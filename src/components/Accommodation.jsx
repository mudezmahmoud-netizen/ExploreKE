import BookingForm from "./BookingForm";
import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { Heart, Star, MapPin, ArrowUpRight } from "lucide-react";

// Convert image paths into paths served by Vite from public/
function getImagePath(image) {
  if (!image) return "/images/Watamu%20Reef%20House.webp";

  if (image.startsWith("file:///")) {
    const filename = image.split(/[\\/]/).pop();
    return `/images/${encodeURIComponent(decodeURIComponent(filename))}`;
  }

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  if (image.startsWith("/images/")) {
    return image;
  }

  const filename = image.replace(/^\.?\/?images\//, "");

  return `/images/${filename
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

function Accommodation() {
  const [accommodations, setAccommodations] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [staysLoading, setStaysLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [selectedStay, setSelectedStay] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Load accommodations from Firestore in real time
  useEffect(() => {
    const accommodationsRef = collection(db, "accommodations");

    const unsubscribe = onSnapshot(
      accommodationsRef,
      (snapshot) => {
        const stays = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setAccommodations(stays);
        setLoadError("");
        setStaysLoading(false);
      },
      (error) => {
        console.error("Error loading accommodations:", error);
        setLoadError("Unable to load accommodations. Please try again.");
        setStaysLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Keep the booking modal synchronized with Firestore changes
  useEffect(() => {
    if (!selectedStay) return;

    const updatedStay = accommodations.find(
      (stay) => String(stay.id) === String(selectedStay.id),
    );

    if (!updatedStay || updatedStay.isAvailable === false) {
      setSelectedStay(null);
      return;
    }

    setSelectedStay(updatedStay);
  }, [accommodations]);

  // Load saved accommodations for the logged-in user
  useEffect(() => {
    let active = true;

    const loadSaved = async () => {
      const user = auth.currentUser;

      if (!user) {
        if (active) {
          setSaved([]);
          setLoading(false);
        }
        return;
      }

      try {
        const savedRef = collection(
          db,
          "users",
          user.uid,
          "savedAccommodations",
        );

        const snapshot = await getDocs(savedRef);

        if (active) {
          setSaved(snapshot.docs.map((item) => item.id));
        }
      } catch (error) {
        console.error("Error loading saved accommodations:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSaved();

    return () => {
      active = false;
    };
  }, []);

  // Add or remove an accommodation from Firestore wishlist
  const toggleSaved = async (stay) => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please log in to save accommodation.");
      return;
    }

    const stayId = String(stay.id);

    if (savingId === stayId) return;

    setSavingId(stayId);

    const stayRef = doc(db, "users", user.uid, "savedAccommodations", stayId);

    try {
      if (saved.includes(stayId)) {
        await deleteDoc(stayRef);

        setSaved((previous) => previous.filter((id) => id !== stayId));
      } else {
        await setDoc(stayRef, {
          name: stay.name || "",
          location: stay.location || "",
          image: stay.image || "",
          price: Number(stay.price) || 0,
          rating: Number(stay.rating) || 0,
          description: stay.description || "",
          label: stay.label || "Resident rate",
          savedAt: new Date(),
        });

        setSaved((previous) => [...previous, stayId]);
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      alert("Could not update your wishlist. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section
      id="accommodation"
      className="border-t border-[#e8eee9] bg-[#f8faf8] px-5 py-14 md:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* SECTION HEADING */}

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#a36d45]">
              Curated Accommodation
            </span>

            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#243a30] sm:text-4xl">
              Stays with verified resident rates
            </h2>
          </div>

          <p className="text-xs text-[#87938b]">
            Showing {accommodations.length} escapes
          </p>
        </div>

        {/* LOADING */}

        {staysLoading && (
          <div className="py-12 text-center text-sm text-[#87938b]">
            Loading accommodations...
          </div>
        )}

        {/* ERROR */}

        {!staysLoading && loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
            {loadError}
          </div>
        )}

        {/* EMPTY STATE */}

        {!staysLoading && !loadError && accommodations.length === 0 && (
          <div className="rounded-xl border border-[#e4eae5] bg-white px-5 py-12 text-center">
            <h3 className="font-serif text-xl font-semibold text-[#263c31]">
              No accommodations available yet
            </h3>

            <p className="mt-2 text-sm text-[#87938b]">
              Please check back soon for new stays.
            </p>
          </div>
        )}

        {/* ACCOMMODATION CARDS */}

        {!staysLoading && !loadError && accommodations.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accommodations.map((stay) => {
              const stayId = String(stay.id);
              const isSaved = saved.includes(stayId);
              const isAvailable = stay.isAvailable !== false;

              return (
                <article
                  key={stayId}
                  className="group overflow-hidden rounded-xl border border-[#e4eae5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* IMAGE */}

                  <div className="relative h-[190px] overflow-hidden">
                    <img
                      src={getImagePath(stay.image)}
                      alt={stay.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          "/images/Watamu%20Reef%20House.webp";
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-[#075f54]">
                      {stay.label || "Resident rate"}
                    </span>

                    {!isAvailable && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-red-600 px-3 py-1.5 text-[10px] font-semibold text-white">
                        Currently unavailable
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleSaved(stay)}
                      disabled={savingId === stayId || loading}
                      aria-label={
                        isSaved
                          ? "Remove from saved places"
                          : "Save accommodation"
                      }
                      className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isSaved
                          ? "text-[#b85c38]"
                          : "text-[#53645a] hover:text-[#b85c38]"
                      }`}
                    >
                      <Heart
                        size={17}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  {/* DETAILS */}

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#263c31]">
                        {stay.name}
                      </h3>

                      <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#ad8146]">
                        <Star size={13} fill="currentColor" />
                        {stay.rating || "New"}
                      </span>
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#87938b]">
                      <MapPin size={13} />
                      {stay.location}
                    </p>

                    <p className="mt-3 min-h-[40px] text-xs leading-5 text-[#78867e]">
                      {stay.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#edf0ed] pt-4">
                      <div>
                        <p className="text-sm font-bold text-[#243a30]">
                          KSh {Number(stay.price || 0).toLocaleString("en-KE")}
                        </p>

                        <p className="text-[10px] text-[#929d95]">per night</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedStay(stay)}
                        disabled={!isAvailable}
                        className="flex items-center gap-1 text-xs font-semibold text-[#075f54] hover:text-[#b85c38] disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:text-gray-400"
                      >
                        {isAvailable ? "Book Now" : "Unavailable"}

                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* BOOKING FORM */}

      {selectedStay && (
        <BookingForm
          stay={selectedStay}
          onClose={() => setSelectedStay(null)}
        />
      )}
    </section>
  );
}

export default Accommodation;
