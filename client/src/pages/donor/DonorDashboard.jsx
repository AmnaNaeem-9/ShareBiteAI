
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

// Dashboard statistic card.
function StatCard({ item }) {
  return (
    <div className="flex min-h-[145px] flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.06)] transition-shadow hover:shadow-[0_8px_24px_-4px_rgba(38,58,50,0.12)]">
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor}`}
        >
          <span className="material-symbols-outlined text-xl">
            {item.icon}
          </span>
        </div>

        <span className="rounded-full bg-[#EAF5EF] px-2 py-1 text-[10px] font-semibold text-[#21865B]">
          Live Data
        </span>
      </div>

      <div>
        <p className="mb-1 text-xs text-[#657B71]">{item.title}</p>

        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold tracking-tight text-[#263A32]">
            {item.value}
          </span>

          <span className="text-xs text-[#3E4942]">{item.unit}</span>
        </div>

        <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
          {item.description}
        </p>
      </div>
    </div>
  );
}

// Format a date for display.
function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Format the collection deadline.
function formatDeadline(date) {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Create date buckets for the donation activity graph.
function getChartBuckets(period) {
  const today = new Date();
  const buckets = [];

  if (period === "Weekly") {
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        label: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        count: 0,
        start: new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate()
        ),
      });
    }
  }

  if (period === "Monthly") {
    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-US", {
          month: "short",
        }),
        count: 0,
        start: date,
      });
    }
  }

  if (period === "Yearly") {
    for (let i = 4; i >= 0; i--) {
      const year = today.getFullYear() - i;

      buckets.push({
        key: String(year),
        label: String(year),
        count: 0,
        start: new Date(year, 0, 1),
      });
    }
  }

  return buckets;
}

// Donation activity graph using actual donation records.
function DonationChart({ donations, period, setPeriod }) {
  const buckets = getChartBuckets(period);

  donations.forEach((donation) => {
    if (!donation.createdAt) return;

    const date = new Date(donation.createdAt);

    if (Number.isNaN(date.getTime())) return;

    let key;

    if (period === "Weekly") {
      key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    } else if (period === "Monthly") {
      key = `${date.getFullYear()}-${date.getMonth()}`;
    } else {
      key = String(date.getFullYear());
    }

    const bucket = buckets.find((item) => item.key === key);

    if (bucket) {
      bucket.count += 1;
    }
  });

  const maxValue = Math.max(
    1,
    ...buckets.map((bucket) => bucket.count)
  );

  const chartHeight = 150;
  const chartBottom = 175;


  const chartWidth = 500;

  const getX = (index) =>
    buckets.length === 1
      ? chartWidth / 2
      : 40 + (index * (chartWidth - 60)) / (buckets.length - 1);

  const getY = (value) =>
    chartBottom - (value / maxValue) * chartHeight;

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] text-[#657B71]">
          <span className="h-2 w-2 rounded-sm bg-[#21865B]" />
          Donations Created
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4EBDD] p-1">
          {["Weekly", "Monthly", "Yearly"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`rounded-md px-3 py-1.5 text-[10px] font-medium transition-colors ${period === item
                  ? "bg-white text-[#263A32] shadow-sm"
                  : "text-[#657B71] hover:text-[#21865B]"
                }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {donations.length === 0 ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-xl bg-[#FAF3E7]">
          <p className="text-xs text-[#657B71]">
            Your donation activity will appear here.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-hidden">
          <svg
            viewBox="0 0 560 220"
            className="h-auto w-full"
            role="img"
            aria-label={`Actual donations created ${period.toLowerCase()}`}
          >
            {[0, 1, 2, 3, 4].map((line) => {
              const value = Math.ceil((maxValue / 4) * line);
              const y = getY(value);

              return (
                <g key={line}>
                  <line
                    x1="35"
                    y1={y}
                    x2="550"
                    y2={y}
                    stroke="#EAEFEA"
                    strokeDasharray="3 4"
                  />

                  <text
                    x="5"
                    y={y + 4}
                    fill="#87958B"
                    fontSize="10"
                  >
                    {value}
                  </text>
                </g>
              );
            })}

            {buckets.map((bucket, index) => {
              const x = getX(index);
              const barHeight =
                (bucket.count / maxValue) * chartHeight;

              return (
                <g key={bucket.key}>
                  <rect
                    x={x - 12}
                    y={chartBottom - barHeight}
                    width="24"
                    height={Math.max(barHeight, 0)}
                    rx="5"
                    fill="#21865B"
                    opacity="0.9"
                  />

                  <text
                    x={x}
                    y="200"
                    textAnchor="middle"
                    fill="#526258"
                    fontSize="10"
                  >
                    {bucket.label}
                  </text>
                </g>
              );
            })}

            <line
              x1="35"
              y1={chartBottom}
              x2="550"
              y2={chartBottom}
              stroke="#DCE5DE"
            />
          </svg>
        </div>
      )}

      <p className="mt-2 text-[10px] text-[#87958B]">
        Based on your actual donation creation dates.
      </p>
    </div>
  );
}

// AI recipient recommendation card.
function RecommendationCard({ item }) {
  const organization = item.organization || {};
  const donation = item.donation || {};

  const matchScore = Math.round(Number(item.match_score) || 0);

  const organizationNeeds = [
    ...(Array.isArray(organization.requiredFoodCategories)
      ? organization.requiredFoodCategories
      : []),
    ...(Array.isArray(organization.preferredFoodTypes)
      ? organization.preferredFoodTypes
      : []),
  ];

  const statusLabel = item.status
    ? String(item.status).replace(/_/g, " ")
    : "Compatibility Result";

  return (
    <div className="rounded-xl bg-[#FAF3E7] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-xs font-semibold leading-4 text-[#263A32]">
            {organization.organizationName || "Recipient Organization"}
          </h4>

          <p className="mt-1 text-[10px] text-[#657B71]">
            {organization.city || "Location unavailable"}
            {organization.province
              ? `, ${organization.province}`
              : ""}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block rounded-full bg-[#C5F6DC] px-2 py-1 text-[10px] font-bold text-[#21865B]">
            {matchScore}% Match
          </span>

          <span className="mt-1 block text-[9px] capitalize text-[#657B71]">
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="mt-3 rounded-lg bg-white/80 p-2">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-[#657B71]">
          Recommended Donation
        </p>

        <p className="mt-1 text-[11px] font-semibold text-[#263A32]">
          {donation.foodName || "Food Donation"}
        </p>

        <p className="mt-1 text-[10px] text-[#657B71]">
          {donation.category || "Category unavailable"}
          {donation.quantity != null
            ? ` • ${donation.quantity} ${donation.measurement || ""}`
            : ""}
        </p>
      </div>

      {organizationNeeds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {organizationNeeds.slice(0, 4).map((need, index) => (
            <span
              key={`${need}-${index}`}
              className="rounded-full bg-white/80 px-2 py-1 text-[9px] text-[#526258]"
            >
              {need}
            </span>
          ))}
        </div>
      )}

      {item.reason && (
        <div className="mt-2">
          <p className="text-[9px] font-semibold text-[#526258]">
            Why this match?
          </p>

          <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
            {item.reason}
          </p>
        </div>
      )}
    </div>
  );
}

// Recent donations table.
function DonationTable({
  donations,
  requests,
  loading,
  activeFilter,
  setActiveFilter,
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filters = [
    { label: "All", value: "all" },
    { label: "Available", value: "available" },
    { label: "Reserved", value: "reserved" },
    { label: "Completed", value: "completed" },
  ];

  const getRecipientRequest = (donationId) => {
    const relatedRequests = requests.filter(
      (request) =>
        request.donation?._id === donationId ||
        request.donation === donationId
    );

    return (
      relatedRequests.find((request) => request.status === "approved") ||
      relatedRequests.find((request) => request.status === "pending") ||
      null
    );
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "available":
        return "bg-[#EAF5EF] text-[#21865B]";
      case "reserved":
        return "bg-[#FFE7C5] text-[#8A5200]";
      case "completed":
        return "bg-[#DDF3E7] text-[#21865B]";
      case "cancelled":
        return "bg-[#FDE8E7] text-[#B42318]";
      case "expired":
        return "bg-[#F0EBDD] text-[#6D6250]";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const filteredDonations = donations.filter((donation) => {
    const matchesFilter =
      activeFilter === "all" || donation.status === activeFilter;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (donation.foodName || "").toLowerCase().includes(search) ||
      (donation.category || "").toLowerCase().includes(search);

    return matchesFilter && matchesSearch;
  });

  return (
    <section className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.06)]">
      <div className="flex flex-col justify-between gap-3 border-b border-[#EAF5EF] pb-4 xl:flex-row xl:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#263A32]">
              Recent Food Donations
            </h2>

            <span className="rounded-full bg-[#EAF5EF] px-2 py-1 text-[9px] font-semibold text-[#21865B]">
              {donations.length} Total Records
            </span>
          </div>

          <p className="mt-1 text-[10px] text-[#657B71]">
            Your actual donation records and their current statuses.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg bg-[#F5EFE3] p-1">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`rounded-md px-2.5 py-1.5 text-[10px] font-medium transition-colors ${activeFilter === filter.value
                  ? "bg-white text-[#21865B] shadow-sm"
                  : "text-[#526258] hover:text-[#21865B]"
                }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="my-3">
        <div className="relative max-w-xs">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-base text-[#87958B]">
            search
          </span>

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search food donations..."
            className="w-full rounded-lg bg-[#FAF3E7] py-2 pl-9 pr-3 text-[10px] text-[#263A32] outline-none focus:ring-1 focus:ring-[#21865B]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] border-collapse text-left">
          <thead>
            <tr className="bg-[#FAF3E7] text-[9px] uppercase tracking-wider text-[#526258]">
              <th className="rounded-l-lg px-3 py-3 font-semibold">
                Food Donation
              </th>

              <th className="px-3 py-3 font-semibold">
                Quantity
              </th>

              <th className="px-3 py-3 font-semibold">
                Collection Deadline
              </th>

              <th className="px-3 py-3 font-semibold">
                Recipient
              </th>

              <th className="rounded-r-lg px-3 py-3 font-semibold">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-10 text-center text-xs text-[#657B71]"
                >
                  Loading your donations...
                </td>
              </tr>
            ) : filteredDonations.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-10 text-center text-xs text-[#657B71]"
                >
                  No donations found.
                </td>
              </tr>
            ) : (
              filteredDonations.map((item) => {
                const relatedRequest = getRecipientRequest(item._id);
                const recipient = relatedRequest?.recipient;

                return (
                  <tr
                    key={item._id}
                    className="border-b border-[#F0F2EE] last:border-0 hover:bg-[#EAF5EF]/40"
                  >
                    <td className="px-3 py-4">
                      <p className="text-xs font-semibold text-[#263A32]">
                        {item.foodName}
                      </p>

                      <p className="mt-1 text-[9px] text-[#657B71]">
                        {item.category}
                      </p>

                      <p className="mt-1 text-[9px] text-[#87958B]">
                        Added {formatDate(item.createdAt)}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <p className="text-xs font-medium text-[#263A32]">
                        {item.quantity} {item.measurement}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <p className="text-xs text-[#263A32]">
                        {formatDeadline(item.collectionDeadline)}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <p className="text-xs font-medium text-[#263A32]">
                        {recipient?.fullName || "Not assigned"}
                      </p>

                      {relatedRequest && (
                        <p className="mt-1 text-[9px] capitalize text-[#657B71]">
                          Request: {relatedRequest.status}
                        </p>
                      )}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-semibold capitalize ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-[10px] text-[#657B71]">
        Showing {filteredDonations.length} of {donations.length} donations.
      </div>
    </section>
  );
}

// Main donor dashboard.
function DonorDashboard() {
  const navigate = useNavigate();

  const [chartPeriod, setChartPeriod] = useState("Weekly");
  const [activeFilter, setActiveFilter] = useState("all");

  // Actual dashboard data.
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // ML recommendation data.
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);
  const [recommendationsError, setRecommendationsError] = useState("");

  // Load actual donor donations and received requests.
  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [donationResponse, requestResponse] = await Promise.all([
          api("/donations/my"),
          api("/requests/received"),
        ]);

        if (isMounted) {
          setDonations(donationResponse.donations || []);
          setRequests(requestResponse.requests || []);
          setDashboardError("");
        }
      } catch (error) {
        if (isMounted) {
          setDashboardError(
            error.message || "Unable to load dashboard data."
          );
        }
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load actual ML recommendations.
  useEffect(() => {
    let isMounted = true;

    const fetchRecommendations = async () => {
      try {
        const response = await api("/matching/donor");

        const matchedRecipients = (response.results || [])
          .flatMap((group) =>
            (group.matches || []).map((match) => ({
              ...match,
              donation: group.donation,
            }))
          )
          .sort(
            (a, b) =>
              Number(b.match_score || 0) -
              Number(a.match_score || 0)
          )
          .slice(0, 3);

        if (isMounted) {
          setRecommendations(matchedRecipients);
          setRecommendationsError("");
        }
      } catch (error) {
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

  // Calculate statistics from actual database records.
  const totalDonations = donations.length;

  const activeDonations = donations.filter((donation) =>
    ["available", "reserved"].includes(donation.status)
  ).length;

  const completedDonations = donations.filter(
    (donation) => donation.status === "completed"
  ).length;

  // Count unique recipients linked to completed donations.
  const completedDonationIds = new Set(
    donations
      .filter((donation) => donation.status === "completed")
      .map((donation) => String(donation._id))
  );

  const servedRecipientIds = new Set(
    requests
      .filter(
        (request) =>
          request.status === "approved" &&
          request.recipient &&
          request.donation &&
          completedDonationIds.has(
            String(request.donation._id || request.donation)
          )
      )
      .map((request) =>
        String(request.recipient._id || request.recipient)
      )
  );

  const recipientsServed = servedRecipientIds.size;

  const stats = [
    {
      title: "Total Donations",
      value: totalDonations.toLocaleString(),
      unit: "Donations",
      description: "All donations created by your account",
      icon: "inventory_2",
      iconBg: "bg-[#F4EBDD]",
      iconColor: "text-[#835500]",
    },
    {
      title: "Active Donations",
      value: activeDonations.toLocaleString(),
      unit: "Active",
      description: "Currently available or reserved",
      icon: "volunteer_activism",
      iconBg: "bg-[#D9F8E9]",
      iconColor: "text-[#21865B]",
    },
    {
      title: "Recipients Served",
      value: recipientsServed.toLocaleString(),
      unit: "Recipients",
      description: "Unique recipients of completed donations",
      icon: "groups",
      iconBg: "bg-[#FFEBD2]",
      iconColor: "text-[#9A5100]",
    },
    {
      title: "Completed Donations",
      value: completedDonations.toLocaleString(),
      unit: "Completed",
      description: "Donations marked as completed",
      icon: "verified",
      iconBg: "bg-[#E3F1EA]",
      iconColor: "text-[#21865B]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFF8EC] text-[#263A32]">
      <DonorSidebar />
      <DonorHeader />

      <main className="min-h-screen pt-20 lg:ml-72">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-8 py-6 max-md:px-4">

          {/* Dashboard introduction */}
          <section className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl bg-white p-6 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.06)]">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#21865B]/5 blur-2xl" />

            <div className="relative">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#C5F6DC] px-3 py-1 text-[10px] font-semibold text-[#21865B]">
                  ShareBite AI Dashboard
                </span>

                <span className="text-[10px] text-[#657B71]">
                  Your donation activity
                </span>
              </div>

              <h1 className="font-[Plus_Jakarta_Sans] text-3xl font-bold leading-tight text-[#263A32] max-sm:text-2xl">
                Donor Overview &
                <br className="max-sm:hidden" /> Food Rescue Hub
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-5 text-[#657B71]">
                Monitor your donations, track completed food rescues,
                and discover compatible recipient organizations through
                AI-powered matching.
              </p>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => navigate("/donor/add-donation")}
                className="flex items-center gap-2 rounded-lg bg-[#21865B] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#176C47]"
              >
                <span className="material-symbols-outlined text-base">
                  add_circle
                </span>

                Add New Donation
              </button>
            </div>
          </section>

          {/* Dashboard error */}
          {dashboardError && (
            <div className="rounded-xl bg-[#FFF0E8] p-4 text-xs text-[#B45309]">
              Unable to load dashboard statistics: {dashboardError}
            </div>
          )}

          {/* Actual statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex min-h-[145px] items-center justify-center rounded-2xl bg-white p-5 shadow-sm"
                >
                  <p className="text-xs text-[#657B71]">
                    Loading statistics...
                  </p>
                </div>
              ))
              : stats.map((item) => (
                <StatCard key={item.title} item={item} />
              ))}
          </section>

          {/* Donation analytics and ML recommendations */}
          <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">

            {/* Actual donation activity graph */}
            <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.06)] xl:col-span-8">
              <div>
                <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#263A32]">
                  Donation Activity
                </h2>

                <p className="mt-1 text-[10px] text-[#657B71]">
                  Number of donations created during the selected period.
                </p>
              </div>

              <div className="border-t border-[#EAF5EF] pt-3">
                {dashboardLoading ? (
                  <div className="flex min-h-[220px] items-center justify-center">
                    <p className="text-xs text-[#657B71]">
                      Loading donation activity...
                    </p>
                  </div>
                ) : (
                  <DonationChart
                    donations={donations}
                    period={chartPeriod}
                    setPeriod={setChartPeriod}
                  />
                )}
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#FAF3E7] p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#21865B] text-white">
                  <span className="material-symbols-outlined">
                    volunteer_activism
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#263A32]">
                    Every donation makes a difference.
                  </p>

                  <p className="mt-1 text-[9px] text-[#657B71]">
                    Your donation activity is updated from your saved records.
                  </p>
                </div>
              </div>
            </div>

            {/* ML-powered recommendations */}
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.06)] xl:col-span-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#263A32]">
                    AI Recommendations
                  </h2>

                  <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                    ML-powered recipient matching based on food
                    compatibility and organization requirements.
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-[#C5F6DC] px-2 py-1 text-[9px] font-semibold text-[#21865B]">
                  <span className="material-symbols-outlined mr-1 align-middle text-xs">
                    auto_awesome
                  </span>
                  AI Powered
                </span>
              </div>

              {recommendationsLoading ? (
                <div className="flex min-h-32 items-center justify-center">
                  <p className="text-xs text-[#657B71]">
                    Finding compatible recipient organizations...
                  </p>
                </div>
              ) : recommendationsError ? (
                <div className="rounded-xl bg-[#FFF0E8] p-4 text-center">
                  <span className="material-symbols-outlined text-2xl text-[#B45309]">
                    error_outline
                  </span>

                  <p className="mt-2 text-xs font-semibold text-[#263A32]">
                    Unable to load recommendations
                  </p>

                  <p className="mt-1 text-[10px] text-[#657B71]">
                    {recommendationsError}
                  </p>
                </div>
              ) : recommendations.length === 0 ? (
                <div className="rounded-xl bg-[#FAF3E7] p-4 text-center">
                  <span className="material-symbols-outlined text-2xl text-[#87958B]">
                    volunteer_activism
                  </span>

                  <p className="mt-2 text-xs font-semibold text-[#263A32]">
                    No recommendations available
                  </p>

                  <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                    Compatible recipient matches will appear here when
                    available donations and recipient requirements are found.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {recommendations.map((item, index) => (
                    <RecommendationCard
                      key={`${item.donation?._id || "donation"}-${item.organization?._id || index}`}
                      item={item}
                    />
                  ))}
                </div>
              )}

              <p className="border-t border-[#EAF5EF] pt-2 text-[9px] leading-4 text-[#87958B]">
                Match scores indicate compatibility rankings, not
                guaranteed donation outcomes. Final donation approval
                remains part of the normal request workflow.
              </p>
            </div>
          </section>

          {/* Actual recent donations */}
          <DonationTable
            donations={donations}
            requests={requests}
            loading={dashboardLoading}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
          />
        </div>
      </main>
    </div>
  );
}

export default DonorDashboard;
