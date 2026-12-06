import { useState } from "react";
import { Search, ArrowRight, Sun, Car, Plane } from "lucide-react";
import { destinations } from "../data/TravelData";

function Hero() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Kenya");

  const filters = [
    { name: "All Kenya", icon: null },
    { name: "Under 2h drive", icon: Car },
    { name: "3–4h drive", icon: Car },
    { name: "Fly-in (1h)", icon: Plane },
  ];

  // Filter destinations based on selected travel option
  const filteredDestinations = destinations.slice(1).filter((destination) => {
    const matchesSearch = destination.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All Kenya" || destination.travelType === filter;

    return matchesSearch && matchesFilter;
  });

  const handleSearch = (e) => {
    e.preventDefault();

    document.getElementById("accommodation")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section
      id="destinations"
      className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-5 py-10 md:grid-cols-2 md:px-8 md:py-12 lg:gap-14 lg:py-14"
    >
      {/* LEFT CONTENT */}

      <div>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dce7df] bg-[#f4f8f4] px-3 py-1.5 text-xs text-[#65766b]">
          <Sun size={14} className="text-[#b88647}" />
          December Season · Coast & Highlands
        </div>

        <h1 className="max-w-[600px] font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#172e26] sm:text-5xl lg:text-[56px]">
          Discover Kenya,
          <br />
          right where it
          <br />
          shines this season.
        </h1>

        <p className="mt-5 max-w-[570px] text-sm leading-7 text-[#78867e]">
          From quick 2-hour Naivasha escapes to sunlit Lamu dhows, explore
          vetted destinations, local activities, and resident-rate stays in one
          place.
        </p>

        {/* SEARCH */}

        <form
          onSubmit={handleSearch}
          className="mt-6 flex max-w-[560px] items-center gap-3 rounded-full border border-[#dce5de] bg-white p-1.5 pl-4 shadow-sm"
        >
          <Search size={18} className="shrink-0 text-[#87938b]" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Diani, Nanyuki, hiking, or eco-lodges..."
            className="min-w-0 flex-1 bg-transparent text-xs text-[#33473b] outline-none placeholder:text-[#a1aaa3]"
          />

          <button
            type="submit"
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#075f54] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#06483f]"
          >
            Explore
            <ArrowRight size={14} />
          </button>
        </form>

        {/* FILTERS */}

        <div className="mt-5">
          <p className="mb-3 text-xs font-medium text-[#526158]">
            Filter escapes from Nairobi:
          </p>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setFilter(item.name)}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-medium transition ${
                    filter === item.name
                      ? "border-[#075f54] bg-[#075f54] text-white"
                      : "border-[#dce5de] bg-white text-[#53655a] hover:border-[#075f54]"
                  }`}
                >
                  {Icon && <Icon size={13} />}
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT IMAGE GALLERY */}

      <div className="grid grid-cols-2 gap-3">
        {/* FEATURED LAMU IMAGE */}

        <div className="group relative col-span-2 h-[250px] overflow-hidden rounded-xl sm:h-[290px]">
          <img
            src="/images/Lamu%20Archipelago.jpeg"
            alt="Lamu Archipelago dhow experience"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />

          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-[#9a6941]">
            Peak Season Now
          </span>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 text-white">
            <h2 className="font-serif text-2xl font-semibold">
              Lamu Archipelago
            </h2>
            <p className="text-[11px]">
              Dhow sunsets, Shela dunes & Swahili stone houses · 1h 20m flight
            </p>
          </div>

          <button
            type="button"
            aria-label="Explore Lamu"
            onClick={() => {
              document.getElementById("accommodation")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="absolute bottom-5 right-4 grid h-9 w-9 place-items-center rounded-full bg-white text-[#075f54] transition hover:bg-[#075f54] hover:text-white"
          >
            <ArrowRight size={17} />
          </button>
        </div>

        {/* SMALL DESTINATION IMAGES */}

        {filteredDestinations.map((destination) => (
          <div
            key={destination.id}
            className="group relative h-[145px] overflow-hidden rounded-xl sm:h-[165px]"
          >
            <img
              src={destination.image}
              alt={destination.name}
              onError={(e) => {
                e.currentTarget.src = "/images/laikipia.jpeg";
              }}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 text-white">
              <p className="mb-1 text-[10px] font-semibold text-[#d9e8d9]">
                {destination.duration}
              </p>

              <h3 className="font-serif text-base font-semibold">
                {destination.name}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Hero;
