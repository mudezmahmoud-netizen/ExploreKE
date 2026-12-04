import { ArrowUpRight, Compass } from "lucide-react";
import { activities } from "../data/TravelData";

function Activities() {
  return (
    <section
      id="activities"
      className="border-t border-[#e8eee9] bg-white px-5 py-14 md:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* SECTION HEADING */}

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[2px] text-[#a36d45]">
              Things to do
            </span>

            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#243a30] sm:text-4xl">
              Activities by landscape
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-[#87938b]">
              Discover unforgettable experiences across Kenya, from coastal
              adventures to wildlife encounters and mountain trails.
            </p>
          </div>

          <a
            href="#planner"
            className="flex items-center gap-1 text-xs font-semibold text-[#075f54] transition hover:text-[#b85c38]"
          >
            Browse all activities
            <ArrowUpRight size={15} />
          </a>
        </div>

        {/* ACTIVITY CARDS */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((activity) => (
            <a
              key={activity.id}
              href="#planner"
              className="group flex min-h-[100px] items-center gap-4 rounded-xl border border-[#e2eae3] bg-[#f8faf8] p-4 transition duration-300 hover:-translate-y-1 hover:border-[#a7c5b5] hover:bg-[#f0f6f1] hover:shadow-md"
            >
              {/* ICON */}

              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e8f1e9] text-2xl transition duration-300 group-hover:bg-[#075f54] group-hover:text-white">
                {activity.icon}
              </div>

              {/* DETAILS */}

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[#31483a] transition group-hover:text-[#075f54]">
                  {activity.name}
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-[#89958c]">
                  {activity.description}
                </p>
              </div>

              <ArrowUpRight
                size={15}
                className="shrink-0 text-[#a4b1a7] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#075f54]"
              />
            </a>
          ))}
        </div>

        {/* BOTTOM MESSAGE */}

        <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-xl bg-[#f4f7f2] p-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#075f54]">
              <Compass size={19} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#31483a]">
                Your next adventure starts here
              </h3>

              <p className="mt-1 text-xs text-[#89958c]">
                Find experiences that make your Kenyan getaway unforgettable.
              </p>
            </div>
          </div>

          <a
            href="#planner"
            className="rounded-full bg-[#075f54] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#06483f]"
          >
            Plan your trip
          </a>
        </div>
      </div>
    </section>
  );
}

export default Activities;
