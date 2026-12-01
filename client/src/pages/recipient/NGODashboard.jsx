
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
// DATA HELPERS
// ==================================================

function getArray(response, key) {
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data?.[key])) return response.data[key];
  return [];
}

function getOrganization(response) {
  return (
    response?.organization ||
    response?.data?.organization ||
    response?.data ||
    response ||
    null
  );
}

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDeadline(deadline) {
  if (!deadline) return "Not specified";

  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleString();
}

function getRequestStatus(status) {
  const labels = {
    pending: "Pending",
    approved: "Accepted",
    rejected: "Rejected",
    cancelled: "Cancelled",
  };

  return labels[status] || status || "Unknown";
}

function getLogisticsStatus(request) {
  const donationStatus = request?.donation?.status;

  if (donationStatus === "completed") return "Received";
  if (donationStatus === "reserved") return "Awaiting Pickup";

  return "Not Tracked";
}

function getLogisticsStyle(status) {
  if (status === "Received") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (status === "Awaiting Pickup") {
    return "bg-[#FFF0D7] text-[#A56A00]";
  }

  return "bg-[#F4F5F3] text-[#657B71]";
}

function getRequestDonor(request) {
  const donor = request?.donor || request?.donation?.donor;

  if (typeof donor === "object" && donor !== null) {
    return donor.fullName || donor.organizationName || "Unknown Donor";
  }

  return "Unknown Donor";
}

function mapRequest(request) {
  const donation = request?.donation || {};

  const requestedQuantity =
    request?.requestedQuantity ?? donation?.quantity;

  const measurement = donation?.measurement || "";

  return {
    id: request?._id,
    name: donation?.foodName || "Donation details unavailable",
    category: donation?.category || "Not specified",
    date: formatDate(request?.createdAt),
    quantity:
      requestedQuantity !== undefined && requestedQuantity !== null
        ? `${requestedQuantity} ${measurement}`.trim()
        : "Not specified",
    donor: getRequestDonor(request),
    requestStatus: getRequestStatus(request?.status),
    logisticsStatus: getLogisticsStatus(request),
  };
}

// ==================================================
// REUSABLE STAT CARD
// ==================================================

function StatCard({
  title,
  value,
  note,
  icon,
  iconBg,
  iconColor,
}) {
  return (
    <article className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#657B71]">
            {title}
          </p>

          <h2 className="mt-2 text-xl font-bold text-[#263A32] sm:text-2xl">
            {value}
          </h2>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon className={`text-2xl ${iconColor}`}>
            {icon}
          </Icon>
        </div>
      </div>

      <p className="mt-3 border-t border-[#F0EEE8] pt-3 text-[10px] text-[#657B71]">
        {note}
      </p>
    </article>
  );
}

// ==================================================
// FOOD NEEDS OVERVIEW
// ==================================================

function FoodNeedsOverview({ organization, loading }) {
  const requiredCategories = Array.isArray(
    organization?.requiredFoodCategories
  )
    ? organization.requiredFoodCategories
    : [];

  const preferredFoodTypes = Array.isArray(
    organization?.preferredFoodTypes
  )
    ? organization.preferredFoodTypes
    : [];

  const dietaryRequirements =
    organization?.dietaryRequirements || "";

  const specialNotes = organization?.specialNotes || "";

  const hasNeeds =
    requiredCategories.length > 0 ||
    preferredFoodTypes.length > 0 ||
    Boolean(organization?.requiredQuantity) ||
    Boolean(dietaryRequirements) ||
    Boolean(specialNotes);

  return (
    <section className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#263A32]">
            Food Needs Overview
          </h3>

          <p className="mt-1 text-[10px] text-[#657B71]">
            Your organization's saved food requirements
          </p>
        </div>

        <Link
          to="/recipient/profile"
          className="rounded-lg border border-[#E9E5DC] px-2.5 py-2 text-[10px] font-semibold text-[#263A32] hover:bg-[#F4F5F3]"
        >
          Edit Needs
        </Link>
      </div>

      {loading ? (
        <p className="py-8 text-center text-xs text-[#657B71]">
          Loading organization needs...
        </p>
      ) : !hasNeeds ? (
        <div className="py-8 text-center">
          <Icon className="text-3xl text-[#9AA69E]">
            inventory_2
          </Icon>

          <p className="mt-2 text-xs font-semibold text-[#263A32]">
            No food requirements added yet
          </p>

          <p className="mt-1 text-[10px] text-[#657B71]">
            Add your organization's food needs to improve donation matching.
          </p>

          <Link
            to="/recipient/profile"
            className="mt-3 inline-block text-[10px] font-bold text-[#21865B] hover:underline"
          >
            Update Organization Needs →
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {requiredCategories.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#657B71]">
                Required Food Categories
              </p>

              <div className="flex flex-wrap gap-1.5">
                {requiredCategories.map((category) => (
                  <span
                    key={category}
                    className="rounded-full bg-[#EAF5EF] px-2.5 py-1.5 text-[10px] font-semibold text-[#21865B]"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>
          )}

          {preferredFoodTypes.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#657B71]">
                Preferred Food Types
              </p>

              <div className="flex flex-wrap gap-1.5">
                {preferredFoodTypes.map((foodType) => (
                  <span
                    key={foodType}
                    className="rounded-full bg-[#FFF0D7] px-2.5 py-1.5 text-[10px] font-semibold text-[#A56A00]"
                  >
                    {foodType}
                  </span>
                ))}
              </div>
            </div>
          )}

          {organization?.requiredQuantity !== undefined &&
            organization?.requiredQuantity !== null &&
            organization?.requiredQuantity !== "" && (
              <div className="rounded-lg bg-[#FAF7F0] p-3">
                <p className="text-[10px] text-[#657B71]">
                  Required Quantity
                </p>

                <p className="mt-1 text-sm font-bold text-[#263A32]">
                  {organization.requiredQuantity}
                </p>
              </div>
            )}

          {dietaryRequirements && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#657B71]">
                Dietary Requirements
              </p>

              <p className="mt-1 text-xs text-[#263A32]">
                {dietaryRequirements}
              </p>
            </div>
          )}

          {specialNotes && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#657B71]">
                Additional Notes
              </p>

              <p className="mt-1 text-xs leading-5 text-[#657B71]">
                {specialNotes}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ==================================================
// DONATION ACTIVITY
// ==================================================

function DonationActivity({ requests, loading }) {
  const monthlyActivity = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        month: date.toLocaleString([], { month: "short" }),
        year: date.getFullYear(),
        count: 0,
      };
    });

    requests.forEach((request) => {
      if (!request?.createdAt) return;

      const date = new Date(request.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const month = months.find(
        (item) =>
          item.month ===
            date.toLocaleString([], { month: "short" }) &&
          item.year === date.getFullYear()
      );

      if (month) month.count += 1;
    });

    return months;
  }, [requests]);

  const maxCount = Math.max(
    ...monthlyActivity.map((item) => item.count),
    1
  );

  const totalRequests = monthlyActivity.reduce(
    (total, item) => total + item.count,
    0
  );

  const monthlyAverage =
    monthlyActivity.length > 0
      ? (totalRequests / monthlyActivity.length).toFixed(1)
      : "0";

  return (
    <section className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-sm">
      <h3 className="text-sm font-bold text-[#263A32]">
        Donation Activity
      </h3>

      <p className="mt-1 text-[10px] text-[#657B71]">
        Your organization's requests over the last six months
      </p>

      {loading ? (
        <p className="py-10 text-center text-xs text-[#657B71]">
          Loading activity...
        </p>
      ) : (
        <>
          <div className="mt-5 flex h-36 items-end justify-between gap-2">
            {monthlyActivity.map((item) => (
              <div
                key={`${item.month}-${item.year}`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-[9px] font-semibold text-[#657B71]">
                  {item.count}
                </span>

                <div
                  className={`w-full max-w-9 rounded-t-md ${
                    item.count > 0
                      ? "bg-[#21865B]"
                      : "bg-[#F0E9DD]"
                  }`}
                  style={{
                    height: `${Math.max(
                      (item.count / maxCount) * 75,
                      4
                    )}%`,
                  }}
                />

                <span className="text-[9px] text-[#657B71]">
                  {item.month}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between border-t border-[#F0EEE8] pt-3 text-[10px]">
            <span className="text-[#657B71]">
              Monthly average requests
            </span>

            <strong className="text-[#263A32]">
              {monthlyAverage}
            </strong>
          </div>
        </>
      )}
    </section>
  );
}

// ==================================================
// RECENT REQUESTS
// ==================================================

function RecentRequests({ requests, loading, error }) {
  const [filter, setFilter] = useState("All");

  const filters = [
    "All",
    "Pending",
    "Accepted",
    "Received",
  ];

  const filteredRequests = requests.filter((request) => {
    if (filter === "All") return true;

    if (filter === "Received") {
      return getLogisticsStatus(request) === "Received";
    }

    return getRequestStatus(request.status) === filter;
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-[#263A32]">
            Recent Requests
          </h3>

          <p className="mt-1 text-[10px] text-[#657B71]">
            Your submitted donation requests and their current status.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-[#F8F5EF] p-1">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-md px-2.5 py-2 text-[9px] font-semibold ${
                filter === item
                  ? "bg-white text-[#21865B] shadow-sm"
                  : "text-[#657B71]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-3 rounded-lg border border-[#F2D9A8] bg-[#FFF8E9] p-3 text-[10px] text-[#835500]">
          {error}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[950px] border-collapse text-left">
          <thead className="bg-[#FFF8EC]">
            <tr className="text-[9px] font-bold uppercase tracking-wider text-[#657B71]">
              <th className="px-3 py-3">Donation & Category</th>
              <th className="px-3 py-3">Request Date / Time</th>
              <th className="px-3 py-3">Quantity</th>
              <th className="px-3 py-3">Donor</th>
              <th className="px-3 py-3">Request Status</th>
              <th className="px-3 py-3">Logistics Status</th>
              <th className="px-3 py-3 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="px-4 py-10 text-center text-xs text-[#657B71]"
                >
                  Loading your requests...
                </td>
              </tr>
            ) : (
              <>
                {filteredRequests.map((request) => {
                  const mapped = mapRequest(request);

                  return (
                    <tr
                      key={request._id}
                      className="border-t border-[#F0EEE8] hover:bg-[#FFF9EF]"
                    >
                      <td className="px-3 py-3">
                        <p className="text-[11px] font-bold text-[#263A32]">
                          {mapped.name}
                        </p>

                        <p className="mt-1 text-[9px] text-[#657B71]">
                          {mapped.category}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#657B71]">
                        {mapped.date}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold">
                        {mapped.quantity}
                      </td>

                      <td className="px-3 py-3 text-[10px] font-semibold">
                        {mapped.donor}
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${
                            request.status === "approved"
                              ? "bg-[#EAF5EF] text-[#21865B]"
                              : request.status === "pending"
                                ? "bg-[#FFF0D7] text-[#A56A00]"
                                : "bg-[#F4F5F3] text-[#657B71]"
                          }`}
                        >
                          {mapped.requestStatus}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${getLogisticsStyle(
                            mapped.logisticsStatus
                          )}`}
                        >
                          {mapped.logisticsStatus}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right">
                        <Link
                          to="/recipient/requests"
                          className="whitespace-nowrap rounded-lg border border-[#E9E5DC] px-2.5 py-2 text-[9px] font-bold text-[#263A32] hover:bg-[#F4F5F3]"
                        >
                          View Request
                        </Link>
                      </td>
                    </tr>
                  );
                })}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-8 text-center text-xs text-[#657B71]"
                    >
                      {requests.length === 0
                        ? "You haven't submitted any donation requests yet."
                        : "No requests found for this filter."}
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between border-t border-[#F0EEE8] p-3 text-[9px]">
        <span className="text-[#657B71]">
          Showing {filteredRequests.length} of {requests.length} requests
        </span>

        <Link
          to="/recipient/requests"
          className="font-bold text-[#21865B] hover:underline"
        >
          View All Requests →
        </Link>
      </div>
    </section>
  );
}

// ==================================================
// MAP BACKEND MATCHING RESULT TO DASHBOARD CARD
// ==================================================

function mapRecommendation(result) {
  const donation = result.donation || {};

  const donorName =
    typeof donation.donor === "object"
      ? donation.donor?.fullName
      : donation.donor;

  const score = Number(result.match_score);

  return {
    id: donation._id,
    name: donation.foodName || "Unnamed Donation",
    description:
      donation.description || "No additional description provided.",
    donor: donorName || "Unknown Donor",
    category: donation.category || "Other",
    quantity: `${donation.quantity ?? "N/A"} ${
      donation.measurement || ""
    }`.trim(),
    deadline: formatDeadline(donation.collectionDeadline),
    temperature: donation.temperature || "Not specified",
    pickupAddress: donation.pickupAddress || "Not specified",
    matchScore: Number.isFinite(score) ? Math.round(score) : null,
    matchStatus: result.status || "",
    matchReason: result.reason || "",
    dietary: Array.isArray(donation.allergens)
      ? donation.allergens
      : [],
  };
}

function getMatchStatusLabel(status) {
  const labels = {
    suitable: "Suitable",
    low_compatibility: "Low Compatibility",
    ineligible: "Not Suitable",
  };

  return labels[status] || "Compatibility Result";
}

// ==================================================
// RECOMMENDED DONATION CARD
// ==================================================

function RecommendedDonationCard({ donation, onViewDetails }) {
  return (
    <article className="rounded-xl border border-[#E9E5DC] bg-[#FFFCF7] p-3 transition hover:border-[#C8DED1]">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#263A32]">
              {donation.name}
            </h3>

            {donation.matchScore !== null && (
              <span className="rounded-full bg-[#EAF5EF] px-2.5 py-1 text-[9px] font-bold text-[#006B45]">
                ✦ {donation.matchScore}% Match
              </span>
            )}
          </div>

          <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
            {donation.description}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#657B71]">
            <span>
              <strong className="text-[#263A32]">Category:</strong>{" "}
              {donation.category}
            </span>

            <span>
              <strong className="text-[#263A32]">Quantity:</strong>{" "}
              {donation.quantity}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#657B71]">
            <span>
              <strong className="text-[#263A32]">Donor:</strong>{" "}
              {donation.donor}
            </span>

            <span>
              <strong className="text-[#263A32]">Deadline:</strong>{" "}
              {donation.deadline}
            </span>
          </div>

          <div className="mt-3 rounded-lg bg-[#FAF7F0] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#263A32]">
                <Icon className="text-base text-[#006B45]">
                  auto_awesome
                </Icon>
                AI Compatibility
              </span>

              <span className="text-[9px] font-semibold text-[#006B45]">
                {getMatchStatusLabel(donation.matchStatus)}
              </span>
            </div>

            <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
              {donation.matchReason ||
                "Compatibility result generated by the ShareBite AI matching model."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(donation)}
          className="shrink-0 rounded-lg bg-[#21865B] px-3 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#176C48]"
        >
          View Details
        </button>
      </div>
    </article>
  );
}

// ==================================================
// NGO DASHBOARD
// ==================================================

function NGODashboard() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Organization information.
  const [organization, setOrganization] = useState(null);
  const [organizationLoading, setOrganizationLoading] = useState(true);

  // Recipient requests.
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");

  // AI recommendations.
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);
  const [recommendationsError, setRecommendationsError] = useState("");

  // Selected recommendation details.
  const [selectedDonation, setSelectedDonation] = useState(null);

  // ------------------------------------------------
  // FETCH ORGANIZATION PROFILE
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchOrganization = async () => {
      try {
        const response = await api("/organizations/my");

        if (isMounted) {
          setOrganization(getOrganization(response));
        }
      } catch (error) {
        console.error("Organization Fetch Error:", error);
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
  // FETCH RECIPIENT REQUESTS
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchRequests = async () => {
      try {
        const response = await api("/requests/my");
        const fetchedRequests = getArray(response, "requests");

        if (isMounted) {
          setRequests(fetchedRequests);
          setRequestsError("");
        }
      } catch (error) {
        console.error("Recipient Requests Error:", error);

        if (isMounted) {
          setRequestsError(
            error.message || "Unable to load your requests."
          );
        }
      } finally {
        if (isMounted) {
          setRequestsLoading(false);
        }
      }
    };

    fetchRequests();

    return () => {
      isMounted = false;
    };
  }, []);

  // ------------------------------------------------
  // FETCH AI RECOMMENDATIONS
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchRecommendations = async () => {
      try {
        const response = await api("/matching/recipient");

        const results = Array.isArray(response.results)
          ? response.results
          : [];

        const mappedRecommendations = results
          .filter((item) => item.donation?._id)
          .map(mapRecommendation);

        if (isMounted) {
          setRecommendations(mappedRecommendations);
        }
      } catch (error) {
        console.error("NGO Dashboard Matching Error:", error);

        if (isMounted) {
          setRecommendationsError(
            error.message || "Unable to load AI recommendations."
          );
        }
      } finally {
        if (isMounted) {
          setRecommendationsLoading(false);
        }
      }
    };

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  // ------------------------------------------------
  // DYNAMIC DASHBOARD STATISTICS
  // ------------------------------------------------

  const statistics = useMemo(() => {
    const totalRequests = requests.length;

    const pendingRequests = requests.filter(
      (request) => request.status === "pending"
    ).length;

    const acceptedRequests = requests.filter(
      (request) => request.status === "approved"
    ).length;

    const receivedDonations = requests.filter(
      (request) => request.donation?.status === "completed"
    ).length;

    return {
      totalRequests,
      pendingRequests,
      acceptedRequests,
      receivedDonations,
    };
  }, [requests]);

  const organizationName =
    organization?.organizationName || "Your Organization";

  const organizationLocation = [
    organization?.city,
    organization?.province,
  ]
    .filter(Boolean)
    .join(", ");

  // ------------------------------------------------
  // DASHBOARD UI
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#263A32]">
      {/* Sidebar */}
      <RecipientSidebar
        activePage="dashboard"
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* Top header */}
      <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E9E5DC] bg-white/95 px-4 backdrop-blur sm:px-6 lg:left-72">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 hover:bg-[#F4F5F3] lg:hidden"
            aria-label="Open navigation"
          >
            <Icon>menu</Icon>
          </button>

          <div>
            <h2 className="text-sm font-bold sm:text-base">
              Welcome Back!
            </h2>

            <p className="text-[10px] text-[#657B71]">
              {organizationLoading
                ? "Loading organization..."
                : organizationName}
            </p>
          </div>
        </div>

        {organizationLocation && (
          <div className="hidden items-center gap-2 rounded-full bg-[#EAF5EF] px-3 py-2 text-[10px] font-semibold text-[#21865B] md:flex">
            <Icon className="text-sm">location_on</Icon>
            {organizationLocation}
          </div>
        )}

        <Link
          to="/recipient/profile"
          className="rounded-full p-2 hover:bg-[#F4F5F3]"
          aria-label="Organization profile"
          title="Organization Profile"
        >
          <Icon>account_circle</Icon>
        </Link>
      </header>

      <main className="min-h-screen pt-20 lg:ml-72">
        <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
          {/* Welcome banner */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-sm lg:flex-row lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#21865B]">
                Food Intake & Distribution
              </p>

              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Your Food Rescue Dashboard
              </h1>

              <p className="mt-2 max-w-xl text-xs leading-5 text-[#657B71]">
                Manage your donation requests, discover available food,
                and keep your organization's food requirements updated.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/recipient/available-food"
                className="rounded-lg bg-[#21865B] px-3 py-2.5 text-[10px] font-bold text-white hover:bg-[#176C48]"
              >
                Browse Available Food
              </Link>

              <Link
                to="/recipient/profile"
                className="rounded-lg bg-[#F5A623] px-3 py-2.5 text-[10px] font-bold text-white hover:bg-[#DB901A]"
              >
                Update Organization Needs
              </Link>
            </div>
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Requests"
              value={
                requestsLoading ? "..." : statistics.totalRequests
              }
              note="All requests submitted by your organization"
              icon="inventory_2"
              iconBg="bg-[#EAF5EF]"
              iconColor="text-[#21865B]"
            />

            <StatCard
              title="Pending Requests"
              value={
                requestsLoading ? "..." : statistics.pendingRequests
              }
              note="Requests awaiting donor response"
              icon="schedule"
              iconBg="bg-[#FFF0D7]"
              iconColor="text-[#F5A623]"
            />

            <StatCard
              title="Accepted Requests"
              value={
                requestsLoading ? "..." : statistics.acceptedRequests
              }
              note="Requests approved by donors"
              icon="task_alt"
              iconBg="bg-[#EAF5EF]"
              iconColor="text-[#21865B]"
            />

            <StatCard
              title="Received Donations"
              value={
                requestsLoading ? "..." : statistics.receivedDonations
              }
              note="Requests linked to completed donations"
              icon="eco"
              iconBg="bg-[#21865B]"
              iconColor="text-white"
            />
          </section>

          {/* Dashboard content */}
          <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
            <div className="min-w-0 space-y-5 xl:col-span-8">
              {/* AI RECOMMENDATIONS */}
              <section className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold">
                      Recommended Food Donations
                    </h2>

                    <p className="mt-1 text-[10px] text-[#657B71]">
                      AI-ranked donations based on your organization's
                      saved requirements and compatibility.
                    </p>
                  </div>

                  <Link
                    to="/recipient/available-food"
                    className="text-[10px] font-bold text-[#21865B] hover:underline"
                  >
                    View All →
                  </Link>
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#EAF5EF] p-3">
                  <Icon className="text-lg text-[#006B45]">
                    auto_awesome
                  </Icon>

                  <p className="text-[10px] leading-4 text-[#006B45]">
                    ShareBite AI ranks available donations using
                    organization needs and compatibility features.
                    Scores are recommendations, not guaranteed outcomes.
                  </p>
                </div>

                {recommendationsLoading && (
                  <div className="py-10 text-center">
                    <Icon className="animate-spin text-3xl text-[#21865B]">
                      progress_activity
                    </Icon>

                    <p className="mt-2 text-xs text-[#657B71]">
                      Loading AI recommendations...
                    </p>
                  </div>
                )}

                {!recommendationsLoading && recommendationsError && (
                  <div className="mt-4 rounded-xl border border-[#F2D9A8] bg-[#FFF8E9] p-4">
                    <div className="flex items-start gap-2">
                      <Icon className="text-lg text-[#A56A00]">
                        warning
                      </Icon>

                      <div>
                        <p className="text-xs font-bold text-[#835500]">
                          AI Recommendations Unavailable
                        </p>

                        <p className="mt-1 text-[10px] leading-4 text-[#835500]">
                          {recommendationsError}
                        </p>

                        <p className="mt-2 text-[10px] text-[#835500]">
                          You can still browse available donations.
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/recipient/available-food"
                      className="mt-3 inline-block rounded-lg bg-[#21865B] px-3 py-2 text-[10px] font-bold text-white"
                    >
                      Browse Available Food
                    </Link>
                  </div>
                )}

                {!recommendationsLoading &&
                  !recommendationsError &&
                  recommendations.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {recommendations.map((donation) => (
                        <RecommendedDonationCard
                          key={donation.id}
                          donation={donation}
                          onViewDetails={setSelectedDonation}
                        />
                      ))}
                    </div>
                  )}

                {!recommendationsLoading &&
                  !recommendationsError &&
                  recommendations.length === 0 && (
                    <div className="py-10 text-center">
                      <Icon className="text-4xl text-[#9AA69E]">
                        inventory_2
                      </Icon>

                      <h3 className="mt-2 text-sm font-bold text-[#263A32]">
                        No Recommendations Available
                      </h3>

                      <p className="mt-1 text-[10px] text-[#657B71]">
                        There are currently no available donations
                        to recommend to your organization.
                      </p>

                      <Link
                        to="/recipient/available-food"
                        className="mt-4 inline-block rounded-lg bg-[#21865B] px-4 py-2.5 text-[10px] font-bold text-white"
                      >
                        Browse Available Food
                      </Link>
                    </div>
                  )}
              </section>

              {/* Recent requests */}
              <RecentRequests
                requests={requests}
                loading={requestsLoading}
                error={requestsError}
              />
            </div>

            {/* Right column */}
            <div className="min-w-0 space-y-5 xl:col-span-4">
              <FoodNeedsOverview
                organization={organization}
                loading={organizationLoading}
              />

              <DonationActivity
                requests={requests}
                loading={requestsLoading}
              />
            </div>
          </section>

          <p className="pb-3 text-center text-[9px] text-[#9AA69E]">
            ShareBite AI · NGO / Recipient Dashboard
          </p>
        </div>
      </main>

      {/* RECOMMENDATION DETAILS MODAL */}
      {selectedDonation && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#263A32]/50 p-4"
          onClick={() => setSelectedDonation(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#21865B]">
                  AI Recommendation Details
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

            <div className="mt-4 space-y-3 rounded-xl bg-[#FFF9EF] p-4 text-xs">
              <p>
                <strong>Donor:</strong>{" "}
                {selectedDonation.donor}
              </p>

              <p>
                <strong>Category:</strong>{" "}
                {selectedDonation.category}
              </p>

              <p>
                <strong>Quantity:</strong>{" "}
                {selectedDonation.quantity}
              </p>

              <p>
                <strong>Collection Deadline:</strong>{" "}
                {selectedDonation.deadline}
              </p>

              <p>
                <strong>Storage:</strong>{" "}
                {selectedDonation.temperature}
              </p>

              <p>
                <strong>Pickup Address:</strong>{" "}
                {selectedDonation.pickupAddress}
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-[#E9E5DC] bg-[#FAF7F0] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xs font-bold text-[#263A32]">
                  <Icon className="text-lg text-[#006B45]">
                    auto_awesome
                  </Icon>
                  AI Compatibility
                </h3>

                {selectedDonation.matchScore !== null && (
                  <span className="text-lg font-bold text-[#006B45]">
                    {selectedDonation.matchScore}%
                  </span>
                )}
              </div>

              <p className="mt-2 text-[10px] font-semibold text-[#263A32]">
                {getMatchStatusLabel(selectedDonation.matchStatus)}
              </p>

              <p className="mt-1 text-[10px] leading-5 text-[#657B71]">
                {selectedDonation.matchReason ||
                  "Compatibility result generated by the ShareBite AI matching model."}
              </p>

              <p className="mt-3 text-[9px] leading-4 text-[#9AA69E]">
                The compatibility score is a model estimate, not a
                guaranteed success probability or food-safety certification.
              </p>
            </div>

            {selectedDonation.dietary.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[10px] font-bold text-[#263A32]">
                  Dietary Information
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {selectedDonation.dietary.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#EAF5EF] px-2.5 py-1 text-[9px] font-semibold text-[#006B45]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-4 text-[10px] leading-5 text-[#657B71]">
              You can view and request this donation from the
              Available Food Donations page.
            </p>

            <Link
              to="/recipient/available-food"
              onClick={() => setSelectedDonation(null)}
              className="mt-4 block w-full rounded-xl bg-[#21865B] px-4 py-3 text-center text-xs font-bold text-white hover:bg-[#176C48]"
            >
              Browse Available Donations
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default NGODashboard;
