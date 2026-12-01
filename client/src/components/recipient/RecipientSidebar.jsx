
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import api from "../../services/api";

const navigation = [
  {
    label: "Dashboard",
    icon: "grid_view",
    path: "/recipient/dashboard",
    key: "dashboard",
  },
  {
    label: "Available Food",
    icon: "inventory_2",
    path: "/recipient/available-food",
    key: "available-food",
  },
  {
    label: "My Requests",
    icon: "pending_actions",
    path: "/recipient/manage-requests",
    key: "requests",
  },
  {
    label: "Profile",
    icon: "corporate_fare",
    path: "/recipient/profile",
    key: "profile",
  },
  {
    label: "Settings",
    icon: "tune",
    path: "/recipient/settings",
    key: "settings",
  },
];

function RecipientSidebar({
  activePage = "dashboard",
  mobileMenuOpen = false,
  setMobileMenuOpen = () => {},
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [organization, setOrganization] = useState(null);
  const [organizationLoading, setOrganizationLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // ------------------------------------------------
  // FETCH ORGANIZATION INFORMATION
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchOrganization = async () => {
      try {
        const response = await api("/organizations/my");

        const organizationData =
          response?.organization ||
          response?.data?.organization ||
          response?.data ||
          response;

        if (isMounted) {
          setOrganization(organizationData);
        }
      } catch (error) {
        console.error("Sidebar Organization Fetch Error:", error);
      } finally {
        if (isMounted) {
          setOrganizationLoading(false);
        }
      }
    };

    fetchOrganization();

    return () => {
      isMounted = false;
    };
  }, []);

  // ------------------------------------------------
  // ORGANIZATION DETAILS
  // ------------------------------------------------

  const organizationName =
    organization?.organizationName || "Organization Profile";

  const organizationType =
    organization?.organizationType || "Recipient Organization";

  const organizationLocation = [
    organization?.city,
    organization?.province,
  ]
    .filter(Boolean)
    .join(", ");

  // ------------------------------------------------
  // LOGOUT
  // ------------------------------------------------

  const handleLogout = async () => {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);

      await logout();

      setMobileMenuOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#263A32]/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col overflow-hidden bg-[#FAF3E7] px-4 py-5 shadow-sm transition-transform duration-300 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo and navigation */}
        <div className="flex min-h-0 flex-1 flex-col">
          <Link
            to="/recipient/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex shrink-0 items-center gap-3 px-1"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006B45] text-white shadow-sm">
              <span className="material-symbols-outlined text-xl">
                nutrition
              </span>
            </span>

            <span>
              <span className="block text-base font-bold leading-tight text-[#263A32]">
                ShareBite AI
              </span>

              <span className="mt-1 block text-[9px] text-[#657B71]">
                Because Every Bite Matters
              </span>
            </span>
          </Link>

          <div className="mt-4 w-fit shrink-0 rounded-full bg-[#EEE7DC] px-3 py-1.5 text-[10px] font-semibold text-[#263A32]">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#F5A623]" />
            NGO / Recipient Partner Hub
          </div>

          {/* Navigation */}
          <nav className="mt-6 min-h-0 flex-1 space-y-1 overflow-y-auto pb-3">
            {navigation.map((item) => {
              const isActive = activePage === item.key;

              return (
                <Link
                  key={item.key}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs transition-all ${
                    isActive
                      ? "bg-[#21865B] font-semibold text-white shadow-sm"
                      : "font-medium text-[#3E4942] hover:bg-[#EEE7DC] hover:text-[#263A32]"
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

        {/* Dynamic organization information */}
        <div className="mt-auto shrink-0 border-t border-[#E8E2D6] bg-[#FAF3E7] pt-4">
          <Link
            to="/recipient/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-xl bg-white p-3 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.08)] transition hover:bg-[#FFFDF8]"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-wide text-[#006B45]">
                Partner Hub Info
              </span>

              <span className="h-2 w-2 rounded-full bg-[#21865B]" />
            </div>

            {organizationLoading ? (
              <p className="py-2 text-[10px] text-[#657B71]">
                Loading organization...
              </p>
            ) : (
              <>
                <p className="text-xs font-bold text-[#263A32]">
                  {organizationName}
                </p>

                <p className="mt-1 text-[10px] text-[#657B71]">
                  {organizationType}
                </p>

                {organizationLocation && (
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#657B71]">
                    <span className="material-symbols-outlined text-sm">
                      location_on
                    </span>

                    {organizationLocation}
                  </div>
                )}

                <p className="mt-3 border-t border-[#F0EEE8] pt-2 text-[9px] font-semibold text-[#21865B]">
                  View Organization Profile →
                </p>
              </>
            )}
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutLoading}
            className="mt-3 flex w-full shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-xl">
              logout
            </span>

            {logoutLoading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}

export default RecipientSidebar;
