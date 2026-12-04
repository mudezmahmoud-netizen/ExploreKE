import { useEffect, useState } from "react";
import { Heart, Star, MapPin, ArrowUpRight } from "lucide-react";
import { accommodations } from "../data/TravelData";

// Convert image paths into paths served by Vite from public/
function getImagePath(image) {
  if (!image) return "/images/Watamu%20Reef%20House.webp";

  // Handle old Windows file paths
  if (image.startsWith("file:///")) {
    const filename = image.split(/[\\/]/).pop();
    return `/images/${encodeURIComponent(decodeURIComponent(filename))}`;
  }

  // Keep external image URLs
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // Keep existing public paths
  if (image.startsWith("/images/")) {
    return image;
  }

  // Remove an old images/ prefix if present
  const filename = image.replace(/^\.?\/?images\//, "");

  return `/images/${filename
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

function Accommodation() {
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("exploreke-saved") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("exploreke-saved", JSON.stringify(saved));
  }, [saved]);

  const toggleSaved = (id) => {
    setSaved((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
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

        {/* ACCOMMODATION CARDS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {accommodations.map((stay) => (
            <article
              key={stay.id}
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

                <button
                  type="button"
                  onClick={() => toggleSaved(stay.id)}
                  aria-label={
                    saved.includes(stay.id)
                      ? "Remove from saved places"
                      : "Save accommodation"
                  }
                  className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm transition ${
                    saved.includes(stay.id)
                      ? "text-[#b85c38]"
                      : "text-[#53645a] hover:text-[#b85c38]"
                  }`}
                >
                  <Heart
                    size={17}
                    fill={saved.includes(stay.id) ? "currentColor" : "none"}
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
                    {stay.rating}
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
                      KSh {(stay.price || 0).toLocaleString("en-KE")}
                    </p>

                    <p className="text-[10px] text-[#929d95]">per night</p>
                  </div>

                  <button
                    type="button"
                    className="flex items-center gap-1 text-xs font-semibold text-[#075f54] hover:text-[#b85c38]"
                  >
                    View details
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Accommodation;
