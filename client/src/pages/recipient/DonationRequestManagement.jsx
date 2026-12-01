
import { useEffect, useMemo, useState } from "react";
import RecipientSidebar from "../../components/recipient/RecipientSidebar";
import api from "../../services/api";

const tabs = ["All", "Pending", "Accepted", "Completed", "Rejected", "Cancelled"];

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function mapCategory(category) {
    if (category === "Fruits" || category === "Vegetables") {
        return "Produce";
    }

    if (category === "Prepared") {
        return "Prepared Meals";
    }

    return category || "Other";
}

function mapStatus(status) {
    const statusMap = {
        pending: "Pending",
        approved: "Accepted",
        rejected: "Rejected",
        cancelled: "Cancelled",
        completed: "Completed",
    };

    return statusMap[String(status || "").toLowerCase()] || "Pending";
}

function mapRequest(raw) {
    const donation =
        raw.donation && typeof raw.donation === "object"
            ? raw.donation
            : {};

    const donor =
        raw.donor && typeof raw.donor === "object"
            ? raw.donor
            : donation.donor && typeof donation.donor === "object"
                ? donation.donor
                : {};

    const foodName = donation.foodName || "Donation details unavailable";
    const donorName = donor.fullName || donor.name || "Donor";
    const category = mapCategory(donation.category);

    const quantity =
        donation.quantity !== undefined
            ? `${donation.quantity} ${donation.measurement || ""}`.trim()
            : raw.requestedQuantity !== undefined
                ? String(raw.requestedQuantity)
                : "Not available";

    const status = mapStatus(raw.status);

    let pickup = "Awaiting donor confirmation";
    let instructions = "Pickup details will be available after donor approval.";

    if (status === "Accepted") {
        pickup = donation.pickupAddress || "Contact the donor for pickup details.";
        instructions =
            donation.accessInstructions ||
            "Please coordinate collection details with the donor.";
    } else if (status === "Rejected") {
        pickup = "Request not approved";
        instructions = "The donor did not approve this donation request.";
    } else if (status === "Cancelled") {
        pickup = "Request cancelled";
        instructions = "This donation request has been cancelled.";
    } else if (status === "Completed") {
        pickup = "Donation completed";
        instructions = "This donation request has been completed.";
    }

    return {
        id: raw._id || raw.id,
        food: foodName,
        category,
        donor: donorName,
        quantity,
        requested: formatDate(raw.createdAt),
        pickup,
        status,
        instructions,
        description: donation.description || "",
        message: raw.message || "",
        createdAt: raw.createdAt ? new Date(raw.createdAt).getTime() : 0,
    };
}

function statusClass(status) {
    return {
        Pending: "bg-amber-100 text-amber-800",
        Accepted: "bg-green-100 text-green-800",
        Completed: "bg-slate-100 text-slate-700",
        Rejected: "bg-red-100 text-red-700",
        Cancelled: "bg-gray-100 text-gray-700",
    }[status] || "bg-gray-100 text-gray-700";
}

function SummaryCard({ label, value, tone = "green" }) {
    const tones = {
        green: "bg-[#EAF5EF] text-[#21865B]",
        orange: "bg-[#FFF2D9] text-[#A66A08]",
        gray: "bg-[#F4F5F3] text-[#526158]",
    };

    return (
        <div className="rounded-xl border border-[#EAF5EF] bg-white p-4">
            <p className="text-sm text-[#64736B]">{label}</p>
            <p className={`mt-2 text-2xl font-bold ${tones[tone].split(" ")[1]}`}>
                {value}
            </p>
        </div>
    );
}

export default function DonationRequestManagement() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState("All");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedId, setSelectedId] = useState(null);

    // Fetch the recipient's actual requests from the backend.
    useEffect(() => {
        let isMounted = true;

        const fetchRequests = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await api("/requests/my");

                if (isMounted) {
                    const formattedRequests = (data.requests || []).map(mapRequest);

                    setRequests(formattedRequests);

                    setSelectedId(
                        formattedRequests.length > 0
                            ? formattedRequests[0].id
                            : null
                    );
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || "Unable to load your donation requests."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchRequests();

        return () => {
            isMounted = false;
        };
    }, []);

    const counts = useMemo(() => ({
        All: requests.length,
        Pending: requests.filter((r) => r.status === "Pending").length,
        Accepted: requests.filter((r) => r.status === "Accepted").length,
        Completed: requests.filter((r) => r.status === "Completed").length,
        Rejected: requests.filter((r) => r.status === "Rejected").length,
        Cancelled: requests.filter((r) => r.status === "Cancelled").length,
    }), [requests]);

    const filteredRequests = useMemo(() => {
        return requests.filter((request) => {
            const matchesTab =
                activeTab === "All" || request.status === activeTab;

            const matchesCategory =
                category === "All" || request.category === category;

            const term = search.trim().toLowerCase();

            const matchesSearch =
                !term ||
                [
                    request.id,
                    request.food,
                    request.donor,
                    request.category,
                ].some((value) =>
                    String(value || "").toLowerCase().includes(term)
                );

            return matchesTab && matchesCategory && matchesSearch;
        });
    }, [requests, activeTab, category, search]);

    const selected =
        requests.find((request) => request.id === selectedId) ||
        filteredRequests[0];

    const exportCsv = () => {
        const header = [
            "Request ID",
            "Food",
            "Category",
            "Donor",
            "Quantity",
            "Requested",
            "Pickup",
            "Status",
        ];

        const rows = filteredRequests.map((r) => [
            r.id,
            r.food,
            r.category,
            r.donor,
            r.quantity,
            r.requested,
            r.pickup,
            r.status,
        ]);

        const csv = [header, ...rows]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value ?? "").replaceAll('"', '""')}"`
                    )
                    .join(",")
            )
            .join("\n");

        const url = URL.createObjectURL(
            new Blob([csv], { type: "text/csv;charset=utf-8;" })
        );

        const link = document.createElement("a");
        link.href = url;
        link.download = "sharebite-my-requests.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <RecipientSidebar activePage="requests" />

            <main className="min-h-screen px-4 pb-8 pt-8 sm:px-6 lg:ml-[280px] lg:px-8">
                <div className="mx-auto max-w-7xl space-y-5">

                    <header>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#21865B]">
                            Recipient workspace
                        </p>

                        <h1 className="mt-1 text-2xl font-bold text-[#263A32] sm:text-3xl">
                            My Requests
                        </h1>

                        <p className="mt-1 text-sm text-[#64736B]">
                            Track and manage your food donation requests.
                        </p>
                    </header>

                    {error && (
                        <div
                            role="alert"
                            className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            <span>{error}</span>

                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="ml-3 font-semibold underline"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <SummaryCard label="Total Requests" value={counts.All} />

                        <SummaryCard
                            label="Pending"
                            value={counts.Pending}
                            tone="orange"
                        />

                        <SummaryCard
                            label="Accepted Donations"
                            value={counts.Accepted}
                        />

                        <SummaryCard
                            label="Completed"
                            value={counts.Completed}
                            tone="gray"
                        />
                    </section>

                    <section className="rounded-xl border border-[#EAF5EF] bg-white p-4 sm:p-5">
                        <div className="flex flex-col gap-3">

                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setActiveTab(tab)}
                                        className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                                            activeTab === tab
                                                ? "bg-[#21865B] text-white"
                                                : "bg-[#F4F5F3] text-[#526158] hover:bg-[#EAF5EF]"
                                        }`}
                                    >
                                        {tab === "Accepted"
                                            ? "Accepted Donations"
                                            : `${tab} Requests`}

                                        <span
                                            className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
                                                activeTab === tab
                                                    ? "bg-white/20"
                                                    : "bg-white"
                                            }`}
                                        >
                                            {counts[tab]}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-[1fr_190px_auto]">
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search food, donor or request ID"
                                    className="w-full rounded-lg border border-[#DCE5DE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#21865B]"
                                />

                                <select
                                    value={category}
                                    onChange={(event) =>
                                        setCategory(event.target.value)
                                    }
                                    className="rounded-lg border border-[#DCE5DE] bg-white px-3 py-2.5 text-sm text-[#405148] outline-none focus:border-[#21865B]"
                                >
                                    <option>All</option>
                                    <option>Bakery</option>
                                    <option>Produce</option>
                                    <option>Dairy</option>
                                    <option>Prepared Meals</option>
                                    <option>Packaged</option>
                                    <option>Other</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setCategory("All");
                                        setActiveTab("All");
                                    }}
                                    className="rounded-lg border border-[#DCE5DE] px-4 py-2.5 text-sm font-semibold text-[#526158] hover:bg-[#F4F5F3]"
                                >
                                    Clear filters
                                </button>
                            </div>
                        </div>
                    </section>

                    <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">

                        <div className="overflow-hidden rounded-xl border border-[#EAF5EF] bg-white">

                            <div className="flex items-center justify-between border-b border-[#EEF2EE] px-4 py-3">
                                <div>
                                    <h2 className="font-bold text-[#263A32]">
                                        Request List
                                    </h2>

                                    <p className="text-xs text-[#718078]">
                                        {filteredRequests.length} matching requests
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={exportCsv}
                                    disabled={filteredRequests.length === 0}
                                    className="rounded-lg border border-[#DCE5DE] px-3 py-2 text-xs font-semibold text-[#21865B] hover:bg-[#EAF5EF] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Export CSV
                                </button>
                            </div>

                            {loading ? (
                                <div className="p-10 text-center text-sm text-[#718078]">
                                    Loading your donation requests...
                                </div>
                            ) : error ? (
                                <div className="p-10 text-center text-sm text-[#718078]">
                                    Your requests could not be loaded.
                                </div>
                            ) : filteredRequests.length === 0 ? (
                                <div className="p-10 text-center text-sm text-[#718078]">
                                    No requests match your filters.
                                </div>
                            ) : (
                                <div className="divide-y divide-[#EEF2EE]">
                                    {filteredRequests.map((request) => (
                                        <article
                                            key={request.id}
                                            onClick={() => setSelectedId(request.id)}
                                            className={`cursor-pointer p-4 transition hover:bg-[#F8FBF8] ${
                                                selected?.id === request.id
                                                    ? "bg-[#F0F8F2]"
                                                    : ""
                                            }`}
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-xs font-bold text-[#21865B]">
                                                            {request.id}
                                                        </span>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(request.status)}`}
                                                        >
                                                            {request.status}
                                                        </span>
                                                    </div>

                                                    <h3 className="mt-1 font-semibold text-[#263A32]">
                                                        {request.food}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-[#718078]">
                                                        {request.donor} · {request.category} · {request.quantity}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#718078]">
                                                        Requested: {request.requested} · Pickup: {request.pickup}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            setSelectedId(request.id);
                                                        }}
                                                        className="rounded-lg border border-[#DCE5DE] px-3 py-2 text-xs font-semibold text-[#405148] hover:bg-[#F4F5F3]"
                                                    >
                                                        Details
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>

                        <aside className="rounded-xl border border-[#EAF5EF] bg-white p-4 sm:p-5">

                            {loading ? (
                                <p className="text-sm text-[#718078]">
                                    Loading request details...
                                </p>
                            ) : selected ? (
                                <>
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-bold text-[#21865B]">
                                                {selected.id}
                                            </p>

                                            <h2 className="mt-1 text-lg font-bold text-[#263A32]">
                                                Request Details
                                            </h2>
                                        </div>

                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(selected.status)}`}
                                        >
                                            {selected.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-3">
                                        <div>
                                            <p className="text-xs text-[#718078]">
                                                Food item
                                            </p>

                                            <p className="text-sm font-semibold text-[#263A32]">
                                                {selected.food}
                                            </p>

                                            <p className="mt-1 text-xs text-[#64736B]">
                                                {selected.description || "No description provided."}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="rounded-lg bg-[#F4F5F3] p-3">
                                                <p className="text-xs text-[#718078]">
                                                    Quantity
                                                </p>

                                                <p className="mt-1 text-sm font-semibold text-[#263A32]">
                                                    {selected.quantity}
                                                </p>
                                            </div>

                                            <div className="rounded-lg bg-[#F4F5F3] p-3">
                                                <p className="text-xs text-[#718078]">
                                                    Category
                                                </p>

                                                <p className="mt-1 text-sm font-semibold text-[#263A32]">
                                                    {selected.category}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#718078]">
                                                Donor
                                            </p>

                                            <p className="text-sm font-semibold text-[#263A32]">
                                                {selected.donor}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#718078]">
                                                Requested on
                                            </p>

                                            <p className="text-sm text-[#263A32]">
                                                {selected.requested}
                                            </p>
                                        </div>

                                        {selected.message && (
                                            <div>
                                                <p className="text-xs text-[#718078]">
                                                    Your message
                                                </p>

                                                <p className="text-sm text-[#263A32]">
                                                    {selected.message}
                                                </p>
                                            </div>
                                        )}

                                        <div>
                                            <p className="text-xs text-[#718078]">
                                                Pickup information
                                            </p>

                                            <p className="text-sm text-[#263A32]">
                                                {selected.pickup}
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-[#64736B]">
                                                {selected.instructions}
                                            </p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-[#718078]">
                                    Select a request to view its details.
                                </p>
                            )}
                        </aside>
                    </section>

                    <p className="text-center text-xs text-[#849188]">
                        ShareBite AI · Your donation requests and their latest backend status.
                    </p>
                </div>
            </main>
        </div>
    );
}
