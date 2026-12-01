
import { useAuth } from "../../context/useAuth";

function DonorHeader() {
  const { user } = useAuth();

  // Get the logged-in donor's name.
  const donorName = user?.fullName || "Donor";

  // Generate initials from the donor's name.
  const initials = donorName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // Get the current time-based greeting.
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good Morning"
      : currentHour < 17
        ? "Good Afternoon"
        : "Good Evening";

  return (
    <header className="fixed left-72 right-0 top-0 z-40 h-20 border-b border-[#EAF5EF] bg-[#FFF8EC]/95 backdrop-blur-xl max-lg:left-0">
      <div className="flex h-full items-center justify-between gap-5 px-8 max-md:px-4">

        {/* Welcome message */}
        <div className="min-w-fit">
          <h2 className="text-sm font-bold text-[#263A32]">
            {greeting}, {donorName}!
          </h2>

          <p className="text-xs text-[#657B71]">
            Welcome to your ShareBite AI Dashboard
          </p>
        </div>

        {/* Search bar */}
        <div className="relative mx-4 max-w-xl flex-1 max-lg:hidden">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-xl text-[#657B71]">
            search
          </span>

          <input
            type="search"
            placeholder="Search donations, recipients, dispatch tracking..."
            className="w-full rounded-xl bg-white py-2.5 pl-11 pr-4 text-sm text-[#263A32] shadow-[0_2px_8px_rgba(38,58,50,0.04)] outline-none placeholder:text-[#9AA69E] focus:ring-2 focus:ring-[#21865B]/30"
          />
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-4">

          {/* Dispatch status */}
          <div className="flex items-center gap-2 rounded-full bg-[#EAF5EF] px-3 py-2 text-xs font-medium text-[#21865B] max-sm:hidden">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#21865B]" />
            Live Dispatch
          </div>

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-xl p-2 text-[#3E4942] transition-colors hover:bg-[#EAF5EF]"
          >
            <span className="material-symbols-outlined text-xl">
              notifications
            </span>

            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5A623]" />
          </button>

          {/* Dynamic donor profile */}
          <div className="flex items-center gap-2 rounded-full bg-white py-1.5 pl-2 pr-3 shadow-sm">

            {/* Dynamic initials */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF5EF] text-sm font-bold text-[#21865B]">
              {initials || "D"}
            </div>

            {/* Dynamic donor name */}
            <div className="max-sm:hidden">
              <p className="text-xs font-semibold text-[#263A32]">
                {donorName}
              </p>

              <p className="flex items-center gap-1 text-[10px] text-[#21865B]">
                <span className="material-symbols-outlined text-xs">
                  verified
                </span>
                Donor Partner
              </p>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
}

export default DonorHeader;
