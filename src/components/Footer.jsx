import { Compass } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-[#e3ebe4] bg-[#f8faf8] px-5 py-10 md:px-8">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        {/* BRAND */}
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#075f54] text-white">
              <Compass size={19} />
            </span>

            <h2 className="font-serif text-xl font-bold text-[#173e34]">
              ExploreKE
            </h2>
          </div>

          <p className="mt-3 max-w-sm text-xs leading-6 text-[#87938b]">
            Built for travellers and residents to discover seasonal
            destinations, authentic activities, and transparent stays across all
            of Kenya.
          </p>
        </div>

        {/* REGIONS */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-[#263b30]">Regions</h3>

          <ul className="space-y-3 text-xs text-[#87938b]">
            <li>
              <a href="#destinations">Coast & Lamu</a>
            </li>
            <li>
              <a href="#destinations">Rift Valley & Lakes</a>
            </li>
            <li>
              <a href="#destinations">Mt. Kenya & Highlands</a>
            </li>
            <li>
              <a href="#destinations">Maasai Mara & Amboseli</a>
            </li>
          </ul>
        </div>

        {/* TRAVEL TOOLS */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-[#263b30]">
            Travel Tools
          </h3>

          <ul className="space-y-3 text-xs text-[#87938b]">
            <li>
              <a href="#planner">One-Stop Guide</a>
            </li>
            <li>
              <a href="#accommodation">Resident Rate Discovery</a>
            </li>
            <li>
              <a href="#planner">3-Day Coastal Itinerary</a>
            </li>
            <li>
              <a href="#activities">Explore Activities</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-9 flex max-w-[1440px] flex-col justify-between gap-3 border-t border-[#e3ebe4] pt-5 text-[10px] text-[#96a097] sm:flex-row">
        <p>© 2026 ExploreKE. All rights reserved.</p>
        <p>Discover Kenya. Travel beautifully.</p>
      </div>
    </footer>
  );
}

export default Footer;
