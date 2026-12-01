
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import RecipientSidebar from "../../components/recipient/RecipientSidebar";

// ==================================================
// REUSABLE ICON
// ==================================================

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-outlined ${className}`}>
      {children}
    </span>
  );
}

// ==================================================
// REUSABLE FILTER SELECT
// ==================================================

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[10px] font-semibold text-[#3E4942]">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg bg-[#FAF3E7] px-3 py-2.5 text-[11px] text-[#263A32] outline-none transition focus:ring-2 focus:ring-[#21865B]/20"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// ==================================================
// MATCH STATUS LABEL
// ==================================================

function getMatchStatusLabel(status) {
  const labels = {
    suitable: "Suitable",
    low_compatibility: "Low Compatibility",
    ineligible: "Not Suitable",
  };

  return labels[status] || "Not Available";
}

// ==================================================
// DONATION CARD
// ==================================================

function DonationCard({ donation, onDetails, onRequest }) {
  const isUrgent = donation.status === "Expiring Soon";

  const matchStatusStyles = {
    suitable: "bg-[#EAF5EF] text-[#006B45]",
    low_compatibility: "bg-[#FFF0D7] text-[#835500]",
    ineligible: "bg-red-50 text-red-600",
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#EAEFEA] bg-white shadow-[0_3px_16px_-4px_rgba(38,58,50,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_22px_-5px_rgba(38,58,50,0.13)]">

      {/* Donation image */}
      <div className="relative h-44 overflow-hidden bg-[#F4EDE1]">
        {donation.image ? (
          <img
            src={donation.image}
            alt={donation.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon className="text-5xl text-[#9AA69E]">
              image
            </Icon>
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[9px] font-bold shadow-sm ${isUrgent
              ? "bg-[#FEAE2C] text-[#6B4500]"
              : "bg-[#21865B] text-white"
            }`}
        >
          {isUrgent ? "⚡ Expiring Soon" : "● Available Now"}
        </span>

        {/* Real ML score */}
        {donation.matchAvailable ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-bold text-[#006B45] shadow-sm">
            ✦ {donation.match}% Match
          </span>
        ) : (
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-bold text-[#657B71] shadow-sm">
            AI Score Unavailable
          </span>
        )}

        <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2.5 py-1.5 text-[9px] font-semibold text-[#263A32]">
          {donation.categoryLabel}
        </span>
      </div>

      {/* Card content */}
      <div className="flex flex-1 flex-col p-4">

        {/* Donor information */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D1E8DC] text-[11px] font-bold text-[#006B45]">
              {donation.initials}
            </span>

            <span className="truncate text-[10px] font-semibold text-[#263A32]">
              {donation.donor}
            </span>

            <Icon className="shrink-0 text-sm text-[#21865B]">
              verified
            </Icon>
          </div>

          <span className="shrink-0 text-[9px] text-[#657B71]">
            {donation.age}
          </span>
        </div>

        {/* Donation name */}
        <h3 className="mt-3 text-sm font-bold leading-snug text-[#263A32] group-hover:text-[#006B45]">
          {donation.name}
        </h3>

        {/* ML compatibility information */}
        <div className="mt-3 rounded-lg border border-[#EAEFEA] bg-[#FAF7F0] p-3">

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#263A32]">
              <Icon className="text-base text-[#006B45]">
                auto_awesome
              </Icon>
              AI Compatibility
            </span>

            {donation.matchAvailable && (
              <span
                className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${matchStatusStyles[donation.matchStatus] ||
                  "bg-[#EEE7DC] text-[#657B71]"
                  }`}
              >
                {getMatchStatusLabel(donation.matchStatus)}
              </span>
            )}
          </div>

          {donation.matchAvailable ? (
            <p className="mt-2 text-[10px] leading-4 text-[#657B71]">
              {donation.matchReason ||
                "Compatibility score generated by the ShareBite AI matching model."}
            </p>
          ) : (
            <p className="mt-2 text-[10px] leading-4 text-[#657B71]">
              An AI compatibility score is currently unavailable for this donation.
            </p>
          )}

          <p className="mt-2 text-[9px] text-[#9AA69E]">
            Compatibility score, not a guaranteed success probability.
          </p>
        </div>

        {/* Quantity */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F4EDE1] px-3 py-2.5">
          <Icon className="text-lg text-[#006B45]">
            inventory_2
          </Icon>

          <span className="text-[10px] font-semibold text-[#3E4942]">
            {donation.quantity}
          </span>
        </div>

        {/* Donation details */}
        <div className="mt-3 space-y-2 rounded-lg bg-[#FAF7F0] p-3">

          <div className="flex items-start gap-2">
            <Icon className="text-base text-[#657B71]">
              store
            </Icon>

            <div>
              <p className="text-[9px] text-[#657B71]">
                Pickup Location
              </p>

              <p className="text-[10px] font-medium text-[#263A32]">
                {donation.pickup}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Icon className="text-base text-[#657B71]">
              event
            </Icon>

            <div>
              <p className="text-[9px] text-[#657B71]">
                Collection Deadline
              </p>

              <p
                className={`text-[10px] font-semibold ${isUrgent ? "text-[#A56A00]" : "text-[#263A32]"
                  }`}
              >
                {donation.deadline}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Icon className="text-base text-[#657B71]">
              device_thermostat
            </Icon>

            <div>
              <p className="text-[9px] text-[#657B71]">
                Storage Requirements
              </p>

              <p className="text-[10px] font-medium text-[#263A32]">
                {donation.temperature}
              </p>
            </div>
          </div>

        </div>

        {/* Dietary tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {donation.dietary.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#EAF5EF] px-2.5 py-1 text-[9px] font-medium text-[#006B45]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Buttons */}
        <div className="mt-auto flex gap-2 pt-4">
          <button
            type="button"
            onClick={() => onDetails(donation)}
            className="flex-1 rounded-lg bg-[#EEE7DC] px-3 py-2.5 text-[10px] font-bold text-[#263A32] transition hover:bg-[#E5DDCF]"
          >
            View Details
          </button>

          <button
            type="button"
            onClick={() => onRequest(donation)}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#006B45] px-3 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#005234]"
          >
            Request Donation
            <Icon className="text-sm">arrow_forward</Icon>
          </button>
        </div>
      </div>
    </article>
  );
}

// ==================================================
// INTAKE NEEDS COMPONENT
// ==================================================

function IntakeNeeds() {
  const [selectedNeeds, setSelectedNeeds] = useState([
    "Halal Prepared Dinners",
    "Bulk Fresh Fruits",
  ]);

  const [alertCreated, setAlertCreated] = useState(false);

  const options = [
    "Halal Prepared Dinners",
    "Bulk Fresh Fruits",
    "Dairy Products",
    "Bakery Items",
    "Fresh Vegetables",
  ];

  const toggleNeed = (item) => {
    setSelectedNeeds((current) =>
      current.includes(item)
        ? current.filter((need) => need !== item)
        : [...current, item]
    );

    setAlertCreated(false);
  };

  return (
    <section className="rounded-xl border border-[#EAEFEA] bg-white p-4 shadow-sm">

      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0D7] text-[#835500]">
          <Icon className="text-xl">notifications_active</Icon>
        </span>

        <div>
          <h2 className="text-sm font-bold text-[#263A32]">
            Organization Intake Needs
          </h2>

          <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
            Select the food categories your organization currently needs.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {options.map((item) => (
          <label
            key={item}
            className="flex cursor-pointer items-center gap-2.5 text-[10px] text-[#263A32]"
          >
            <input
              type="checkbox"
              checked={selectedNeeds.includes(item)}
              onChange={() => toggleNeed(item)}
              className="h-3.5 w-3.5 accent-[#006B45]"
            />

            {item}
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setAlertCreated(true)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#EEE7DC] px-3 py-3 text-[10px] font-bold text-[#263A32] transition hover:bg-[#E5DDCF]"
      >
        <Icon className="text-sm">notifications</Icon>
        Save Intake Preferences
      </button>

      {alertCreated && (
        <p className="mt-3 rounded-lg bg-[#EAF5EF] p-2.5 text-[10px] text-[#006B45]">
          Your demo intake preferences have been saved.
        </p>
      )}

      <p className="mt-3 text-[9px] leading-4 text-[#9AA69E]">
        AI matching uses the organization needs saved in your profile.
        These checklist selections are demonstration-only.
      </p>

    </section>
  );
}

// ==================================================
// RESCUE VELOCITY COMPONENT
// ==================================================

function RescueVelocity() {
  return (
    <section className="rounded-xl border border-[#EAEFEA] bg-white p-4 shadow-sm">

      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#657B71]">
            Monthly Impact
          </p>

          <h2 className="mt-1 text-sm font-bold text-[#263A32]">
            Rescue Velocity
          </h2>
        </div>

        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#006B45]">
          <Icon>trending_up</Icon>
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-[#EAF5EF] p-3">
          <p className="text-[9px] font-medium text-[#657B71]">
            Meals Rescued
          </p>

          <p className="mt-1 text-xl font-bold text-[#006B45]">
            1,840
          </p>

          <p className="mt-1 text-[9px] text-[#657B71]">
            This month
          </p>
        </div>

        <div className="rounded-xl bg-[#FFF0D7] p-3">
          <p className="text-[9px] font-medium text-[#835500]">
            CO₂ Saved
          </p>

          <p className="mt-1 text-xl font-bold text-[#835500]">
            2.4 Tons
          </p>

          <p className="mt-1 text-[9px] text-[#835500]">
            Estimated
          </p>
        </div>

      </div>

      <p className="mt-3 text-[9px] leading-4 text-[#9AA69E]">
        Illustrative demonstration metrics. Actual impact will be calculated
        from completed and verified donations.
      </p>

    </section>
  );
}

// ==================================================
// MAP BACKEND DONATION + ML RESULT -> CARD SHAPE
// ==================================================

function mapDonation(raw, matchingResult = null) {
  const donorName = raw.donor?.fullName || "Unknown Donor";

  const parsedDeadline = raw.collectionDeadline
    ? new Date(raw.collectionDeadline)
    : null;

  const deadlineDate =
    parsedDeadline && !Number.isNaN(parsedDeadline.getTime())
      ? parsedDeadline
      : null;

  const deadlineHours = deadlineDate
    ? (deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60)
    : 999;

  const temperatureLabels = {
    room: "Room Temperature",
    chilled: "Refrigerated",
    frozen: "Frozen",
  };

  const categoryTags = {
    Prepared: ["prepared"],
    Bakery: ["bakery"],
    Fruits: ["produce"],
    Vegetables: ["produce"],
    Dairy: ["cold"],
    Packaged: [],
    Other: [],
  };

  const allergens = Array.isArray(raw.allergens)
    ? raw.allergens
    : [];

  const tags = [
    ...(categoryTags[raw.category] || []),
    ...(raw.temperature === "chilled" || raw.temperature === "frozen"
      ? ["cold"]
      : []),
    ...(allergens.includes("Halal") ? ["halal"] : []),
  ];

  const createdAt = raw.createdAt
    ? new Date(raw.createdAt).getTime()
    : 0;

  const matchScore =
    matchingResult &&
      Number.isFinite(Number(matchingResult.match_score))
      ? Math.round(Number(matchingResult.match_score))
      : null;

  return {
    id: raw._id,

    createdAt,

    deadlineDate,

    donor: donorName,

    initials: donorName.charAt(0).toUpperCase(),

    age: createdAt
      ? new Date(createdAt).toLocaleDateString()
      : "",

    name: raw.foodName || "Unnamed Donation",

    description: raw.description || "",

    category: raw.category || "Other",

    categoryLabel: raw.category || "Other",

    quantity: `${raw.quantity} ${raw.measurement}`,

    pickup: raw.pickupAddress || "Not specified",

    deadline: deadlineDate
      ? deadlineDate.toLocaleString()
      : "Not specified",

    deadlineHours,

    temperature:
      temperatureLabels[raw.temperature] || "Not specified",

    storage: raw.temperature || "",

    dietary: allergens,

    // Real ML result from the FastAPI matching service.
    match: matchScore,

    matchAvailable: matchScore !== null,

    matchStatus: matchingResult?.status || "",

    matchReason: matchingResult?.reason || "",

    // Derive the urgent label from the actual deadline.
    status:
      raw.status === "available" && deadlineHours <= 3
        ? "Expiring Soon"
        : raw.status,

    tags,

    image: raw.image || "",
  };
}

// ==================================================
// MAIN AVAILABLE FOOD DONATIONS PAGE
// ==================================================

function AvailableFoodDonations() {

  // Sidebar
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Donation data from backend + ML service
  const [donationData, setDonationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchingError, setMatchingError] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [deadline, setDeadline] = useState("all");
  const [storage, setStorage] = useState("all");
  const [dietary, setDietary] = useState("all");
  const [sort, setSort] = useState("urgent");
  const [quickFilter, setQuickFilter] = useState("");

  // Display mode
  const [view, setView] = useState("grid");

  // Modals
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [requestDonation, setRequestDonation] = useState(null);

  // Request form
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");

  // ------------------------------------------------
  // FETCH DONATIONS AND AI MATCHING RESULTS
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchDonations = async () => {
      setLoading(true);
      setError("");
      setMatchingError("");

      try {
        // First, get the available donations.
        const donationResponse = await api("/donations");

        const rawDonations = donationResponse.donations || [];

        // Then, get recipient-specific ML matching results.
        let matchingResults = [];

        try {
          const matchingResponse = await api("/matching/recipient");

          matchingResults = matchingResponse.results || [];

        } catch (matchingErr) {
          console.error("AI Matching Error:", matchingErr);

          if (isMounted) {
            setMatchingError(
              matchingErr.message ||
              "AI matching is temporarily unavailable."
            );
          }
        }

        // Create a lookup using donation IDs.
        const matchingMap = new Map();

        matchingResults.forEach((result) => {
          const donationId = result.donation?._id;

          if (donationId) {
            matchingMap.set(String(donationId), result);
          }
        });

        // Merge each donation with its corresponding ML result.
        const mappedDonations = rawDonations.map((raw) =>
          mapDonation(
            raw,
            matchingMap.get(String(raw._id)) || null
          )
        );

        if (isMounted) {
          setDonationData(mappedDonations);
        }

      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load available donations."
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDonations();

    return () => {
      isMounted = false;
    };
  }, []);

  // ------------------------------------------------
  // FILTER AND SORT DONATIONS
  // ------------------------------------------------

  const filteredDonations = useMemo(() => {
    let result = donationData.filter((donation) => {

      const searchText = `
        ${donation.name}
        ${donation.donor}
        ${donation.category}
      `.toLowerCase();

      if (
        search &&
        !searchText.includes(search.toLowerCase())
      ) {
        return false;
      }

      if (
        category !== "all" &&
        donation.category !== category
      ) {
        return false;
      }

      // Urgent deadline: within the next 3 hours.
      if (
        deadline === "urgent" &&
        (
          donation.deadlineHours < 0 ||
          donation.deadlineHours > 3
        )
      ) {
        return false;
      }

      // Donations with today's collection deadline.
      if (deadline === "today") {
        const now = new Date();

        const todayStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );

        const tomorrowStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1
        );

        if (
          !donation.deadlineDate ||
          donation.deadlineDate < todayStart ||
          donation.deadlineDate >= tomorrowStart
        ) {
          return false;
        }
      }

      // Donations with tomorrow's collection deadline.
      if (deadline === "tomorrow") {
        const now = new Date();

        const tomorrowStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 1
        );

        const dayAfterTomorrow = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + 2
        );

        if (
          !donation.deadlineDate ||
          donation.deadlineDate < tomorrowStart ||
          donation.deadlineDate >= dayAfterTomorrow
        ) {
          return false;
        }
      }

      if (
        storage !== "all" &&
        donation.storage !== storage
      ) {
        return false;
      }

      if (
        dietary !== "all" &&
        !donation.dietary.includes(dietary)
      ) {
        return false;
      }

      // Quick filters
      if (
        quickFilter === "urgent" &&
        (
          donation.deadlineHours < 0 ||
          donation.deadlineHours > 3
        )
      ) {
        return false;
      }

      if (
        quickFilter === "prepared" &&
        !donation.tags.includes("prepared")
      ) {
        return false;
      }

      if (
        quickFilter === "bakery" &&
        !donation.tags.includes("bakery")
      ) {
        return false;
      }

      if (
        quickFilter === "produce" &&
        !donation.tags.includes("produce")
      ) {
        return false;
      }

      if (
        quickFilter === "cold" &&
        !donation.tags.includes("cold")
      ) {
        return false;
      }

      if (
        quickFilter === "halal" &&
        !donation.tags.includes("halal")
      ) {
        return false;
      }

      return true;
    });

    // Sorting
    if (sort === "urgent") {
      result.sort(
        (a, b) => a.deadlineHours - b.deadlineHours
      );

    } else if (sort === "match") {
      // Donations with ML results appear before donations
      // for which an AI score is unavailable.
      result.sort(
        (a, b) => (b.match ?? -1) - (a.match ?? -1)
      );

    } else if (sort === "newest") {
      result.sort(
        (a, b) => b.createdAt - a.createdAt
      );
    }

    return result;

  }, [
    donationData,
    search,
    category,
    deadline,
    storage,
    dietary,
    sort,
    quickFilter,
  ]);

  // ------------------------------------------------
  // RESET FILTERS
  // ------------------------------------------------

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setDeadline("all");
    setStorage("all");
    setDietary("all");
    setSort("urgent");
    setQuickFilter("");
  };

  // ------------------------------------------------
  // QUICK FILTER
  // ------------------------------------------------

  const chooseQuickFilter = (value) => {
    setQuickFilter((current) =>
      current === value ? "" : value
    );
  };

  // ------------------------------------------------
  // REQUEST MODAL
  // ------------------------------------------------

  const closeRequestModal = () => {
    if (requestSubmitting) {
      return;
    }

    setRequestDonation(null);
    setRequestSubmitted(false);
    setRequestMessage("");
    setRequestError("");
  };

  // ------------------------------------------------
  // SUBMIT DONATION REQUEST TO BACKEND
  // ------------------------------------------------

  const submitRequest = async () => {
    if (!requestDonation || requestSubmitting) {
      return;
    }

    setRequestSubmitting(true);
    setRequestError("");

    try {
      await api("/requests", {
        method: "POST",
        body: JSON.stringify({
          donationId: requestDonation.id,
          message: requestMessage.trim(),
        }),
      });

      setRequestSubmitted(true);

    } catch (err) {
      setRequestError(
        err.message || "Unable to submit your donation request."
      );

    } finally {
      setRequestSubmitting(false);
    }
  };

  // ==================================================
  // PAGE UI
  // ==================================================

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#263A32]">

      {/* ==========================================
          RECIPIENT SIDEBAR
      ========================================== */}

      <RecipientSidebar
        activePage="available-food"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* ==========================================
          TOP HEADER
      ========================================== */}

      <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E9E5DC] bg-[#FFF9EF]/95 px-4 backdrop-blur-xl sm:px-6 lg:left-72">

        {/* Left side */}
        <div className="flex min-w-0 items-center gap-3">

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 hover:bg-[#F4F5F3] lg:hidden"
            aria-label="Open navigation"
          >
            <Icon>menu</Icon>
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              Welcome Back, Helping Hands!
            </p>

            <p className="truncate text-[10px] text-[#657B71]">
              Helping Hands Community Kitchen & Food Pantry
            </p>
          </div>

        </div>

        {/* Search */}
        <div className="hidden max-w-xs flex-1 xl:block">
          <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
            <Icon className="text-[#657B71]">
              search
            </Icon>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search available food..."
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">

          <span className="hidden items-center gap-2 rounded-full bg-[#EAF5EF] px-3 py-2 text-[9px] font-semibold text-[#006B45] md:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#21865B]" />
            Intake Open · Accepting Donations
          </span>

          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-full p-2 hover:bg-[#F4F5F3]"
          >
            <Icon>notifications</Icon>

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FEAE2C]" />
          </button>

          <div className="hidden items-center gap-2 sm:flex">
            <div className="text-right">
              <p className="text-[10px] font-semibold">
                Helping Hands Shelter
              </p>

              <p className="text-[9px] text-[#657B71]">
                Verified Organization
              </p>
            </div>

            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#006B45] text-white">
              <Icon>person</Icon>
            </span>
          </div>

        </div>
      </header>

      {/* ==========================================
          MAIN CONTENT
      ========================================== */}

      <main className="min-h-screen pt-16 lg:ml-72">

        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-7">

          {/* ======================================
              PAGE TITLE
          ====================================== */}

          <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">

            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-[#006B45]">
                Recipient Portal / Food Marketplace
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Available Food Donations
              </h1>

              <p className="mt-1 text-xs text-[#657B71]">
                Discover surplus food and request donations
                that match your organization's needs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <span className="rounded-full bg-[#FFF0D7] px-3 py-2 text-[9px] font-semibold text-[#835500]">
                ✦ AI Matching Enabled
              </span>

              {/* Grid/List view */}
              <div className="flex rounded-lg bg-[#EEE7DC] p-1">

                <button
                  type="button"
                  onClick={() => setView("grid")}
                  className={`rounded-md px-3 py-2 text-[10px] font-semibold ${view === "grid"
                      ? "bg-white text-[#006B45] shadow-sm"
                      : "text-[#657B71]"
                    }`}
                >
                  <Icon className="mr-1 inline text-sm">
                    grid_view
                  </Icon>
                  Grid
                </button>

                <button
                  type="button"
                  onClick={() => setView("list")}
                  className={`rounded-md px-3 py-2 text-[10px] font-semibold ${view === "list"
                      ? "bg-white text-[#006B45] shadow-sm"
                      : "text-[#657B71]"
                    }`}
                >
                  <Icon className="mr-1 inline text-sm">
                    view_list
                  </Icon>
                  List
                </button>

              </div>

            </div>
          </div>

          {/* ======================================
              SEARCH AND FILTER PANEL
          ====================================== */}

          <section className="rounded-xl border border-[#EAEFEA] bg-white p-4 shadow-sm sm:p-5">

            {/* Search input */}
            <div className="relative">
              <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#657B71]">
                search
              </Icon>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search food by name, donor, or category..."
                className="w-full rounded-lg bg-[#FAF3E7] py-3 pl-10 pr-3 text-xs outline-none transition focus:ring-2 focus:ring-[#21865B]/20"
              />
            </div>

            {/* Filters */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">

              <FilterSelect
                label="Food Category"
                value={category}
                onChange={setCategory}
                options={[
                  { label: "All Categories", value: "all" },
                  { label: "Prepared Meals", value: "Prepared" },
                  { label: "Bakery & Pastry", value: "Bakery" },
                  { label: "Fresh Fruits", value: "Fruits" },
                  { label: "Fresh Vegetables", value: "Vegetables" },
                  { label: "Dairy Products", value: "Dairy" },
                  { label: "Packaged Food", value: "Packaged" },
                  { label: "Other", value: "Other" },
                ]}
              />

              <FilterSelect
                label="Collection Deadline"
                value={deadline}
                onChange={setDeadline}
                options={[
                  { label: "All Deadlines", value: "all" },
                  { label: "Under 3 Hours", value: "urgent" },
                  { label: "Today", value: "today" },
                  { label: "Tomorrow", value: "tomorrow" },
                ]}
              />

              <FilterSelect
                label="Storage Type"
                value={storage}
                onChange={setStorage}
                options={[
                  { label: "All Storage", value: "all" },
                  { label: "Room Temperature", value: "room" },
                  { label: "Refrigerated", value: "chilled" },
                  { label: "Frozen", value: "frozen" },
                ]}
              />

              <FilterSelect
                label="Dietary Requirements"
                value={dietary}
                onChange={setDietary}
                options={[
                  { label: "Any Dietary Type", value: "all" },
                  { label: "Vegetarian", value: "Vegetarian" },
                  { label: "Vegan", value: "Vegan" },
                  { label: "Gluten", value: "Contains Wheat / Gluten" },
                  { label: "Dairy-Free", value: "Dairy-Free" },
                  { label: "Nut-Free", value: "Nut-Free Kitchen" },
                  { label: "Halal", value: "Halal" },
                  { label: "Kosher", value: "Kosher" },
                  { label: "Contains Dairy & Eggs", value: "Contains Dairy & Eggs" },
                ]}
              />

              <FilterSelect
                label="Sort By"
                value={sort}
                onChange={setSort}
                options={[
                  { label: "Most Urgent First", value: "urgent" },
                  { label: "Highest Match", value: "match" },
                  { label: "Newest First", value: "newest" },
                ]}
              />

            </div>

            {/* Quick filters */}
            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[#F0EEE8] pt-4 xl:flex-row xl:items-center">

              <div className="flex flex-wrap items-center gap-2">

                <span className="mr-1 text-[10px] font-semibold text-[#3E4942]">
                  Quick Filters:
                </span>

                {[
                  ["urgent", "⚡ Urgent"],
                  ["prepared", "🥗 Prepared Meals"],
                  ["bakery", "🥖 Bakery"],
                  ["produce", "🥦 Fresh Produce"],
                  ["cold", "❄️ Cold Storage"],
                  ["halal", "Halal"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => chooseQuickFilter(value)}
                    className={`rounded-full px-3 py-1.5 text-[9px] font-semibold transition ${quickFilter === value
                        ? "bg-[#006B45] text-white"
                        : "bg-[#EEE7DC] text-[#3E4942] hover:bg-[#E5DDCF]"
                      }`}
                  >
                    {label}
                  </button>
                ))}

              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#006B45] hover:underline"
              >
                <Icon className="text-sm">restart_alt</Icon>
                Reset Filters
              </button>

            </div>

          </section>

          {/* ======================================
              AI INTAKE BANNER
          ====================================== */}

          <section className="relative mt-5 flex flex-col justify-between gap-3 overflow-hidden rounded-xl border border-[#EAEFEA] bg-white p-4 shadow-sm md:flex-row md:items-center">

            <div className="absolute bottom-0 left-0 top-0 w-1.5 bg-gradient-to-b from-[#006B45] via-[#21865B] to-[#FEAE2C]" />

            <div className="flex items-start gap-3 pl-1 md:items-center">

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#006B45]">
                <Icon className="text-2xl">auto_awesome</Icon>
              </span>

              <div>
                <div className="flex flex-wrap items-center gap-2">

                  <h2 className="text-sm font-bold text-[#263A32]">
                    AI Intake Recommendations
                  </h2>

                  <span className="rounded-full bg-[#97F6C2] px-2 py-1 text-[9px] font-semibold text-[#005234]">
                    ML Powered
                  </span>

                </div>

                <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                  The matching model ranks available donations using
                  your organization's saved food categories, dietary
                  requirements, storage compatibility, and collection deadlines.
                </p>
              </div>

            </div>

          </section>

          {/* ======================================
              DONATIONS AND ORGANIZATION SIDEBAR
          ====================================== */}

          <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-12">

            {/* LEFT: DONATION LISTINGS */}
            <section className="min-w-0 xl:col-span-9">

              <div className="mb-4 flex items-center justify-between gap-2">

                <div>
                  <h2 className="text-base font-bold text-[#263A32]">
                    Discover Donations
                  </h2>

                  <p className="mt-1 text-[10px] text-[#657B71]">
                    {filteredDonations.length} matching donations
                  </p>
                </div>

                <span className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-[9px] font-semibold text-[#006B45]">
                  Available for Request
                </span>

              </div>

              {/* ML service warning */}
              {matchingError && !loading && (
                <div className="mb-4 rounded-lg border border-[#F2D9A8] bg-[#FFF8E9] p-3 text-[10px] leading-4 text-[#835500]">
                  AI matching is temporarily unavailable. Donations are
                  still displayed, but their compatibility scores may be missing.
                </div>
              )}

              {/* Donation cards */}
              <div
                className={
                  view === "list"
                    ? "grid grid-cols-1 gap-4"
                    : "grid grid-cols-1 gap-4 md:grid-cols-2"
                }
              >

                {loading ? (
                  <p className="col-span-full py-10 text-center text-sm text-[#657B71]">
                    Loading donations and AI recommendations...
                  </p>
                ) : error ? (
                  <p className="col-span-full py-10 text-center text-sm text-red-600">
                    {error}
                  </p>
                ) : (
                  filteredDonations.map((donation) => (
                    <DonationCard
                      key={donation.id}
                      donation={donation}
                      onDetails={setSelectedDonation}
                      onRequest={(donation) => {
                        setRequestDonation(donation);
                        setRequestMessage("");
                        setRequestError("");
                        setRequestSubmitted(false);
                      }}
                    />
                  ))
                )}

              </div>

              {/* Empty state */}
              {!loading && !error && filteredDonations.length === 0 && (
                <div className="rounded-xl border border-[#E9E5DC] bg-white px-4 py-14 text-center">

                  <Icon className="text-5xl text-[#9AA69E]">
                    search_off
                  </Icon>

                  <h3 className="mt-3 text-sm font-bold text-[#263A32]">
                    No Matching Donations Found
                  </h3>

                  <p className="mt-1 text-[10px] text-[#657B71]">
                    Try changing your search or filter settings.
                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-lg bg-[#21865B] px-4 py-2.5 text-[10px] font-bold text-white hover:bg-[#006B45]"
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* Pagination presentation */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 text-[9px] shadow-sm">

                <span className="text-[#657B71]">
                  Showing {filteredDonations.length} donations
                </span>

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    disabled
                    className="rounded-lg bg-[#EEE7DC] px-3 py-2 text-[#9AA69E]"
                  >
                    ‹
                  </button>

                  <span className="rounded-lg bg-[#006B45] px-3 py-2 font-bold text-white">
                    1
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      alert("Additional donation pages will be connected later.")
                    }
                    className="rounded-lg bg-[#EEE7DC] px-3 py-2"
                  >
                    2
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      alert("Additional donation pages will be connected later.")
                    }
                    className="rounded-lg bg-[#EEE7DC] px-3 py-2"
                  >
                    ›
                  </button>

                </div>

              </div>

            </section>

            {/* RIGHT: ORGANIZATION INFORMATION */}
            <aside className="space-y-4 xl:col-span-3">

              <IntakeNeeds />

              <RescueVelocity />

            </aside>

          </div>

          {/* Footer */}
          <footer className="pb-3 pt-6 text-center text-[9px] text-[#9AA69E]">
            ShareBite AI · Every Bite Matters · Sample Demonstration Data
          </footer>

        </div>
      </main>

      {/* ==========================================
          DONATION DETAILS MODAL
      ========================================== */}

      {selectedDonation && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#263A32]/50 p-4"
          onClick={() => setSelectedDonation(null)}
        >

          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="flex items-start justify-between gap-3">

              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#006B45]">
                  Donation Details
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#263A32]">
                  {selectedDonation.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDonation(null)}
                aria-label="Close details"
                className="rounded-lg p-2 hover:bg-[#F4F5F3]"
              >
                <Icon>close</Icon>
              </button>

            </div>

            {selectedDonation.image ? (
              <img
                src={selectedDonation.image}
                alt={selectedDonation.name}
                className="mt-4 h-48 w-full rounded-xl object-cover"
              />
            ) : (
              <div className="mt-4 flex h-48 w-full items-center justify-center rounded-xl bg-[#F4EDE1]">
                <Icon className="text-5xl text-[#9AA69E]">
                  image
                </Icon>
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[#FAF3E7] p-4 text-[11px] sm:grid-cols-2">

              <p>
                <strong>Donor:</strong> {selectedDonation.donor}
              </p>

              <p>
                <strong>Category:</strong> {selectedDonation.category}
              </p>

              <p>
                <strong>Quantity:</strong> {selectedDonation.quantity}
              </p>

              <p>
                <strong>Pickup:</strong> {selectedDonation.pickup}
              </p>

              <p>
                <strong>Deadline:</strong> {selectedDonation.deadline}
              </p>

              <p>
                <strong>Status:</strong> {selectedDonation.status}
              </p>

              <p className="sm:col-span-2">
                <strong>Storage:</strong> {selectedDonation.temperature}
              </p>

              {selectedDonation.description && (
                <p className="sm:col-span-2">
                  <strong>Description:</strong> {selectedDonation.description}
                </p>
              )}

            </div>

            {/* ML compatibility details */}
            <div className="mt-4 rounded-xl border border-[#EAEFEA] bg-[#FAF7F0] p-4">

              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xs font-bold text-[#263A32]">
                  <Icon className="text-lg text-[#006B45]">
                    auto_awesome
                  </Icon>
                  AI Compatibility
                </h3>

                {selectedDonation.matchAvailable && (
                  <span className="text-sm font-bold text-[#006B45]">
                    {selectedDonation.match}%
                  </span>
                )}
              </div>

              {selectedDonation.matchAvailable ? (
                <>
                  <p className="mt-2 text-[10px] font-semibold text-[#263A32]">
                    {getMatchStatusLabel(selectedDonation.matchStatus)}
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-[#657B71]">
                    {selectedDonation.matchReason ||
                      "Compatibility score generated by the ShareBite AI matching model."}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-[10px] leading-5 text-[#657B71]">
                  An AI compatibility score is currently unavailable.
                </p>
              )}

              <p className="mt-2 text-[9px] leading-4 text-[#9AA69E]">
                This score indicates model-estimated compatibility. It
                does not guarantee a successful donation or certify food safety.
              </p>

            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedDonation.dietary.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#EAF5EF] px-2.5 py-1 text-[9px] font-semibold text-[#006B45]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="mt-4 text-[10px] leading-5 text-[#657B71]">
              Food storage and handling information is donor-reported.
              Your organization must verify food eligibility and safe
              handling before collection. The AI match score does not
              certify food safety.
            </p>

            <button
              type="button"
              onClick={() => {
                setRequestDonation(selectedDonation);
                setRequestMessage("");
                setRequestError("");
                setRequestSubmitted(false);
                setSelectedDonation(null);
              }}
              className="mt-4 w-full rounded-xl bg-[#006B45] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#005234]"
            >
              Request This Donation
            </button>

          </div>

        </div>
      )}

      {/* ==========================================
          REQUEST DONATION MODAL
      ========================================== */}

      {requestDonation && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#263A32]/50 p-4"
          onClick={closeRequestModal}
        >

          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >

            {!requestSubmitted ? (
              <>

                <div className="flex items-start justify-between gap-3">

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#006B45]">
                      Donation Request
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-[#263A32]">
                      Request Food Donation
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={closeRequestModal}
                    disabled={requestSubmitting}
                    aria-label="Close request"
                    className="rounded-lg p-2 hover:bg-[#F4F5F3] disabled:opacity-50"
                  >
                    <Icon>close</Icon>
                  </button>

                </div>

                <div className="mt-4 rounded-xl bg-[#FAF3E7] p-3">

                  <p className="text-xs font-bold text-[#263A32]">
                    {requestDonation.name}
                  </p>

                  <p className="mt-1 text-[10px] text-[#657B71]">
                    Donor: {requestDonation.donor}
                  </p>

                  <p className="mt-1 text-[10px] text-[#657B71]">
                    Available: {requestDonation.quantity}
                  </p>

                </div>

                {/* Message */}
                <label className="mt-4 block">

                  <span className="mb-1.5 block text-[10px] font-semibold text-[#263A32]">
                    Message to Donor (Optional)
                  </span>

                  <textarea
                    rows={3}
                    value={requestMessage}
                    onChange={(event) =>
                      setRequestMessage(event.target.value)
                    }
                    placeholder="Add collection details or a message..."
                    disabled={requestSubmitting}
                    className="w-full resize-none rounded-lg border border-[#E9E5DC] px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#21865B]/20 disabled:bg-[#F4F5F3]"
                  />

                </label>

                <p className="mt-3 text-[9px] leading-4 text-[#657B71]">
                  Your request will be sent to the donor for approval.
                  This request is for the entire available donation.
                </p>

                {/* API error */}
                {requestError && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-[10px] text-red-600">
                    {requestError}
                  </p>
                )}

                <div className="mt-4 flex gap-2">

                  <button
                    type="button"
                    onClick={closeRequestModal}
                    disabled={requestSubmitting}
                    className="flex-1 rounded-lg bg-[#EEE7DC] px-3 py-3 text-xs font-bold text-[#263A32] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={submitRequest}
                    disabled={requestSubmitting}
                    className="flex-1 rounded-lg bg-[#006B45] px-3 py-3 text-xs font-bold text-white transition hover:bg-[#005234] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {requestSubmitting
                      ? "Submitting..."
                      : "Confirm Request"}
                  </button>

                </div>

              </>
            ) : (

              <div className="py-5 text-center">

                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF5EF] text-[#006B45]">
                  <Icon className="text-3xl">check_circle</Icon>
                </span>

                <h2 className="mt-4 text-lg font-bold text-[#263A32]">
                  Request Submitted Successfully!
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#657B71]">
                  Your request for {requestDonation.name} has been
                  sent to the donor. You can track its status in
                  My Requests.
                </p>

                <button
                  type="button"
                  onClick={closeRequestModal}
                  className="mt-5 w-full rounded-xl bg-[#006B45] px-4 py-3 text-xs font-bold text-white"
                >
                  Done
                </button>

              </div>

            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default AvailableFoodDonations;
