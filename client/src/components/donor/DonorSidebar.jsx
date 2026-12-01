
import { Link, useLocation, useNavigate } from "react-router-dom";

// Sidebar navigation items
const navigationItems = [
  { label: "Dashboard", icon: "dashboard", path: "/donor/dashboard" },
  { label: "Add Food Donation", icon: "add_circle", path: "/donor/add-donation" },
  { label: "AI Recommendations", icon: "auto_awesome", path: "/donor/ai-recommendations" },
  {
    label: "Donation History",
    icon: "history",
    path: "/donor/history",
    id: "history",
  },
  {
    label: "Profile",
    icon: "person",
    path: "/donor/profile",
    id: "profile",
  },
  {
    label: "Settings",
    icon: "settings",
    path: "/donor/settings",
    id: "settings",
  }
];

function DonorSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  // Check whether a navigation link is currently active
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    // Authentication and session cleanup will be connected later.
    navigate("/login");
  };

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-72 flex-col justify-between bg-[#F8F1E5] shadow-[0_1px_8px_rgba(0,0,0,0.04)] max-lg:hidden">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 pb-6 pt-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#21865B] text-white">
            <span className="material-symbols-outlined text-2xl">
              eco
            </span>
          </div>

          <div>
            <h2 className="text-base font-bold tracking-tight text-[#263A32]">
              ShareBite AI
            </h2>
            <p className="text-[10px] tracking-wide text-[#657B71]">
              Because Every Bite Matters
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex flex-col gap-1 px-3">
          {navigationItems.map((item) => {
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active
                  ? "bg-[#21865B] text-white shadow-sm"
                  : "text-[#3E4942] hover:bg-[#EAF5EF] hover:text-[#21865B]"
                  }`}
              >
                <span className="material-symbols-outlined text-xl">
                  {item.icon}
                </span>

                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Organization details and logout */}
      <div className="p-3">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#F0E9DC] p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFE0B2] font-semibold text-[#633F00]">
            #
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#263A32]">
              Partner Hub
            </p>
            <p className="truncate text-[10px] text-[#657B71]">
              ID: SB-104-NYC
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <span className="material-symbols-outlined text-xl">
            logout
          </span>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default DonorSidebar;
