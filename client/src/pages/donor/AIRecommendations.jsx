
import { useEffect, useState } from "react";
import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

// Reusable organization recommendation card.
function RecipientCard({ recipient, donation, index }) {
  const [expanded, setExpanded] = useState(index === 0);

  const organization = recipient.organization || {};
  const score = Number(recipient.match_score || 0);

  const scoreColor =
    recipient.status === "suitable"
      ? "bg-[#DDF4E6] text-[#21865B]"
      : "bg-[#FFF0D9] text-[#8A5900]";

  const categories = [
    ...(organization.requiredFoodCategories || []),
    ...(organization.preferredFoodTypes || []),
  ];

  return (
    <article className="rounded-2xl bg-white p-4 shadow-[0_3px_15px_rgba(38,58,50,0.05)]">
      {/* Organization heading */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#21865B]">
            <span className="material-symbols-outlined text-2xl">
              {organization.organizationType
                ?.toLowerCase()
                .includes("shelter")
                ? "night_shelter"
                : organization.organizationType
                  ?.toLowerCase()
                  .includes("kitchen")
                  ? "soup_kitchen"
                  : "volunteer_activism"}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#21865B]">
                #{index + 1} AI Recommendation
              </span>

              {index === 0 && recipient.status === "suitable" && (
                <span className="rounded-full bg-[#FFF0D9] px-2 py-0.5 text-[9px] font-semibold text-[#8A5900]">
                  Top Match
                </span>
              )}
            </div>

            <h3 className="mt-1 text-base font-bold text-[#263A32]">
              {organization.organizationName || "Unnamed Organization"}
            </h3>

            <p className="mt-1 text-xs text-[#657B71]">
              {organization.organizationType || "Recipient Organization"}
            </p>

            {(organization.city || organization.province) && (
              <p className="mt-2 flex items-center gap-1 text-[10px] text-[#657B71]">
                <span className="material-symbols-outlined text-sm">
                  location_on
                </span>
                {[organization.city, organization.province]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
          </div>
        </div>

        {/* Model compatibility score */}
        <div className="shrink-0 text-center">
          <div className={`rounded-xl px-3 py-2 ${scoreColor}`}>
            <p className="text-2xl font-bold">{score.toFixed(2)}%</p>
            <p className="text-[9px] font-semibold">
              Compatibility Score
            </p>
          </div>
        </div>
      </div>

      {/* Matching information */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-[#FAF3E7] p-3">
          <p className="text-[10px] font-semibold text-[#657B71]">
            Donation Category
          </p>
          <p className="mt-1 text-xs font-bold text-[#263A32]">
            {donation.category || "Not specified"}
          </p>
        </div>

        <div className="rounded-xl bg-[#FAF3E7] p-3">
          <p className="text-[10px] font-semibold text-[#657B71]">
            Matching Status
          </p>
          <p className="mt-1 text-xs font-bold capitalize text-[#263A32]">
            {recipient.status?.replace("_", " ") || "Not available"}
          </p>
        </div>
      </div>

      {/* Organization needs */}
      <div className="mt-3 rounded-xl bg-[#F7F8F5] p-3">
        <p className="text-[10px] font-bold text-[#263A32]">
          Organization Food Requirements
        </p>

        {categories.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {[...new Set(categories)].map((category) => (
              <span
                key={category}
                className="rounded-full bg-[#EAF5EF] px-3 py-1 text-[10px] text-[#21865B]"
              >
                {category}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-[10px] text-[#657B71]">
            No food categories specified in the organization profile.
          </p>
        )}
      </div>

      {/* Expandable explanation */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="mt-3 flex w-full items-center justify-between rounded-lg bg-[#EAF5EF] px-3 py-2 text-left text-xs font-semibold text-[#21865B]"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-base">
            psychology
          </span>
          AI Matching Explanation
        </span>

        <span className="material-symbols-outlined text-base">
          {expanded ? "expand_less" : "expand_more"}
        </span>
      </button>

      {expanded && (
        <div className="mt-2 rounded-lg bg-[#F7F8F5] p-3">
          <p className="text-xs leading-5 text-[#526258]">
            {recipient.reason ||
              "The matching model evaluated this organization against the donation."}
          </p>

          {organization.dietaryRequirements && (
            <p className="mt-2 text-[10px] text-[#657B71]">
              <strong>Dietary requirements:</strong>{" "}
              {organization.dietaryRequirements}
            </p>
          )}

          {organization.storage && (
            <p className="mt-1 text-[10px] text-[#657B71]">
              <strong>Storage information:</strong>{" "}
              {organization.storage}
            </p>
          )}

          {organization.specialNotes && (
            <p className="mt-1 text-[10px] text-[#657B71]">
              <strong>Additional needs:</strong>{" "}
              {organization.specialNotes}
            </p>
          )}

          {organization.requiredQuantity > 0 && (
            <p className="mt-1 text-[10px] text-[#657B71]">
              <strong>Required quantity:</strong>{" "}
              {organization.requiredQuantity} (unit not specified)
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function AIRecommendations() {
  const [donationGroups, setDonationGroups] = useState([]);
  const [selectedDonationId, setSelectedDonationId] = useState("");
  const [recipientType, setRecipientType] = useState("All");
  const [sortBy, setSortBy] = useState("match");
  const [showAll, setShowAll] = useState(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch actual AI recommendations from the backend.
  const fetchRecommendations = async () => {
    try {
      const response = await api("/matching/donor");

      const groups = response.results || [];

      setDonationGroups(groups);

      setSelectedDonationId((currentId) => {
        const stillExists = groups.some(
          (group) => group.donation?._id === currentId
        );

        return stillExists
          ? currentId
          : groups[0]?.donation?._id || "";
      });

      setError("");
    } catch (err) {
      setError(err.message || "Unable to load AI recommendations.");
    } finally {
      setLoading(false);
    }
  };

  // Load recommendations when the page first opens.
  // Loading is already true in the initial state.
  useEffect(() => {
    let isMounted = true;

    const loadRecommendations = async () => {
      try {
        const response = await api("/matching/donor");

        if (!isMounted) return;

        const groups = response.results || [];

        setDonationGroups(groups);

        setSelectedDonationId((currentId) => {
          const stillExists = groups.some(
            (group) => group.donation?._id === currentId
          );

          return stillExists
            ? currentId
            : groups[0]?.donation?._id || "";
        });
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load AI recommendations."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  // Find the selected donation and its matching organizations.
  const selectedGroup = donationGroups.find(
    (group) => group.donation?._id === selectedDonationId
  );

  const selectedDonation = selectedGroup?.donation;

  // Filter and sort actual organization recommendations.
  // useMemo is unnecessary for this straightforward calculation.
  let filteredRecipients = [...(selectedGroup?.matches || [])];

  if (recipientType !== "All") {
    filteredRecipients = filteredRecipients.filter((item) => {
      const type = (
        item.organization?.organizationType || ""
      ).toLowerCase();

      if (recipientType === "Shelters") {
        return type.includes("shelter");
      }

      if (recipientType === "Kitchens") {
        return type.includes("kitchen");
      }

      if (recipientType === "Pantries") {
        return type.includes("pantry");
      }

      return true;
    });
  }

  if (sortBy === "match") {
    filteredRecipients.sort(
      (a, b) => b.match_score - a.match_score
    );
  }

  const visibleRecipients = showAll
    ? filteredRecipients
    : filteredRecipients.slice(0, 3);

  // Refresh recommendations when the user clicks Refresh.
  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    await fetchRecommendations();
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#263A32]">
      <DonorSidebar />
      <DonorHeader />

      <main className="min-h-screen pt-20 lg:ml-72">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-8 py-6 max-md:px-4">

          {/* Page heading */}
          <section className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[11px] text-[#657B71]">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-[#21865B]">
                  AI Recipient Matching
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-[Plus_Jakarta_Sans] text-3xl font-bold tracking-tight text-[#263A32] max-sm:text-2xl">
                  AI-Powered Recipient Matching
                </h1>

                <span className="flex items-center gap-1 rounded-full bg-[#DDF4E6] px-3 py-1.5 text-[10px] font-semibold text-[#21865B]">
                  <span className="material-symbols-outlined text-sm">
                    psychology
                  </span>
                  ML Matching Active
                </span>
              </div>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#657B71]">
                Discover recipient organizations ranked by your trained
                machine learning model using food category, dietary
                compatibility, storage compatibility, and collection deadline.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#EAF5EF] px-4 py-3 text-xs font-semibold text-[#21865B] transition-colors hover:bg-[#DDF4E6] disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-xl">
                refresh
              </span>
              Refresh Recommendations
            </button>
          </section>

          {/* Loading state */}
          {loading && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <span className="material-symbols-outlined animate-spin text-4xl text-[#21865B]">
                progress_activity
              </span>
              <p className="mt-3 text-sm font-semibold text-[#263A32]">
                Finding suitable recipient organizations...
              </p>
              <p className="mt-1 text-xs text-[#657B71]">
                Our ML model is evaluating your available donations.
              </p>
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-white p-6">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-2xl text-red-500">
                  error
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#263A32]">
                    Unable to load recommendations
                  </h2>
                  <p className="mt-1 text-xs text-[#657B71]">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="mt-3 rounded-lg bg-[#21865B] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* No donations */}
          {!loading && !error && donationGroups.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <span className="material-symbols-outlined text-5xl text-[#9AA69E]">
                inventory_2
              </span>
              <h2 className="mt-3 text-base font-bold text-[#263A32]">
                No Available Donations
              </h2>
              <p className="mt-2 text-sm text-[#657B71]">
                You need an available donation with a future collection
                deadline before recipient recommendations can be generated.
              </p>
            </div>
          )}

          {/* Actual donation and recommendation results */}
          {!loading && !error && donationGroups.length > 0 && (
            <>
              {/* Donation selector */}
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#657B71]">
                    Select Your Donation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#263A32]">
                    {donationGroups.length} available donation
                    {donationGroups.length !== 1 ? "s" : ""} evaluated
                  </p>
                </div>

                <select
                  value={selectedDonationId}
                  onChange={(event) => {
                    setSelectedDonationId(event.target.value);
                    setShowAll(true);
                  }}
                  className="max-w-full rounded-lg bg-[#FAF3E7] px-3 py-2.5 text-xs text-[#263A32] outline-none focus:ring-2 focus:ring-[#21865B]/30 sm:min-w-[340px]"
                >
                  {donationGroups.map((group) => (
                    <option
                      key={group.donation._id}
                      value={group.donation._id}
                    >
                      {group.donation.foodName} — {group.donation.category}
                    </option>
                  ))}
                </select>
              </section>

              {/* Selected donation details */}
              {selectedDonation && (
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                  <div className="rounded-2xl bg-white p-4 shadow-sm xl:col-span-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-xl text-[#21865B]">
                        inventory_2
                      </span>
                      <h2 className="text-sm font-bold text-[#263A32]">
                        Selected Donation
                      </h2>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#263A32]">
                      {selectedDonation.foodName}
                    </h3>

                    {selectedDonation.description && (
                      <p className="mt-1 text-xs leading-5 text-[#657B71]">
                        {selectedDonation.description}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-[10px] text-[#657B71]">
                          Food Category
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#263A32]">
                          {selectedDonation.category}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#657B71]">
                          Quantity
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#263A32]">
                          {selectedDonation.quantity}{" "}
                          {selectedDonation.measurement}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-[#657B71]">
                          Collection Deadline
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#263A32]">
                          {selectedDonation.collectionDeadline
                            ? new Date(
                              selectedDonation.collectionDeadline
                            ).toLocaleString()
                            : "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-[10px] text-[#21865B]">
                        {selectedDonation.temperature ||
                          "Storage not specified"}
                      </span>

                      {(selectedDonation.allergens || []).map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-[#FAF3E7] px-3 py-1.5 text-[10px] text-[#657B71]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#EAF5EF] p-4">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#263A32]">
                      <span className="material-symbols-outlined text-[#21865B]">
                        psychology
                      </span>
                      About AI Matching
                    </h2>

                    <p className="mt-2 text-[11px] leading-5 text-[#526258]">
                      Your Random Forest model evaluates donation and
                      organization compatibility. Incompatible dietary,
                      storage, category, or deadline conditions are
                      screened before recommendations are ranked.
                    </p>

                    <p className="mt-3 text-[10px] leading-4 text-[#657B71]">
                      Compatibility scores are generated by a model trained
                      on synthetic data. They are not guaranteed delivery
                      or acceptance probabilities.
                    </p>
                  </div>
                </section>
              )}

              {/* Filters */}
              <section className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#263A32]">
                    Refine Recipient Matches
                  </h2>

                  <button
                    type="button"
                    onClick={() => {
                      setRecipientType("All");
                      setSortBy("match");
                      setShowAll(true);
                    }}
                    className="text-[10px] font-semibold text-[#21865B] hover:underline"
                  >
                    Reset filters
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-[10px] font-semibold text-[#657B71]">
                    Organization Type
                    <select
                      value={recipientType}
                      onChange={(event) =>
                        setRecipientType(event.target.value)
                      }
                      className="mt-1.5 w-full rounded-lg bg-[#FAF3E7] p-2.5 text-xs font-normal text-[#263A32] outline-none"
                    >
                      <option value="All">All Organizations</option>
                      <option value="Shelters">Shelters</option>
                      <option value="Kitchens">Community Kitchens</option>
                      <option value="Pantries">Food Pantries</option>
                    </select>
                  </label>

                  <label className="text-[10px] font-semibold text-[#657B71]">
                    Sort By
                    <select
                      value={sortBy}
                      onChange={(event) => setSortBy(event.target.value)}
                      className="mt-1.5 w-full rounded-lg bg-[#FAF3E7] p-2.5 text-xs font-normal text-[#263A32] outline-none"
                    >
                      <option value="match">Highest AI Match Score</option>
                    </select>
                  </label>
                </div>
              </section>

              {/* Recommendation results */}
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#263A32]">
                      Recommended Recipient Organizations
                    </h2>
                    <p className="mt-1 text-xs text-[#657B71]">
                      {filteredRecipients.length} organizations returned
                      for this donation.
                    </p>
                  </div>
                </div>

                {filteredRecipients.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {visibleRecipients.map((recipient, index) => (
                      <RecipientCard
                        key={recipient.organization?._id || index}
                        recipient={recipient}
                        donation={selectedDonation}
                        index={index}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white p-8 text-center">
                    <span className="material-symbols-outlined text-4xl text-[#9AA69E]">
                      search_off
                    </span>
                    <p className="mt-2 text-sm font-semibold text-[#263A32]">
                      No organizations match this filter
                    </p>
                    <p className="mt-1 text-xs text-[#657B71]">
                      Try selecting another organization type.
                    </p>
                  </div>
                )}

                {filteredRecipients.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAll(!showAll)}
                    className="mt-4 w-full rounded-xl border border-[#DCE8DF] bg-white py-3 text-xs font-semibold text-[#21865B] hover:bg-[#EAF5EF]"
                  >
                    {showAll ? "Show Top 3 Recipients" : "Show All Matches"}
                  </button>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default AIRecommendations;
