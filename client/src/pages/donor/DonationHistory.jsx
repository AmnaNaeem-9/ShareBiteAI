
import { useEffect, useMemo, useState } from "react";
import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

const statusStyles = {
    available: "bg-green-100 text-green-800",
    reserved: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-600",
};

const statusLabels = {
    available: "Available",
    reserved: "Reserved",
    completed: "Completed",
    cancelled: "Cancelled",
    expired: "Expired",
};

const categories = [
    "Prepared",
    "Bakery",
    "Fruits",
    "Vegetables",
    "Dairy",
    "Packaged",
    "Other",
];

const measurements = ["Kg", "Portions", "Meals", "Boxes"];

function StatCard({ title, value, subtitle, icon, color }) {
    return (
        <div className="rounded-xl border border-[#EAE7DF] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <span className={`material-symbols-outlined rounded-lg p-2 ${color}`}>
                    {icon}
                </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#263A32]">
                {value}
            </h2>

            <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>
    );
}

function formatDate(date) {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString();
}

function toDateTimeLocal(date) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    const offset = value.getTimezoneOffset() * 60000;

    return new Date(value.getTime() - offset)
        .toISOString()
        .slice(0, 16);
}

function formatDateTime(date) {
    if (!date) return "Not available";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "Not available";

    return value.toLocaleString();
}

function requestStatusStyle(status) {
    const styles = {
        pending: "bg-amber-100 text-amber-800",
        approved: "bg-green-100 text-green-800",
        rejected: "bg-red-100 text-red-700",
    };

    return styles[String(status || "").toLowerCase()] || "bg-gray-100 text-gray-700";
}

function DonationHistory() {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Recipient requests received for this donor's donations.
    const [receivedRequests, setReceivedRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [requestsError, setRequestsError] = useState("");
    const [requestMessage, setRequestMessage] = useState("");
    const [requestActionId, setRequestActionId] = useState(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("Newest");
    const [page, setPage] = useState(1);

    const [selectedDonation, setSelectedDonation] = useState(null);
    const [editingDonation, setEditingDonation] = useState(null);
    const [saving, setSaving] = useState(false);

    const [editForm, setEditForm] = useState({
        foodName: "",
        category: "",
        description: "",
        quantity: "",
        measurement: "",
        preparationTime: "",
        collectionDeadline: "",
        temperature: "",
        pickupAddress: "",
        accessInstructions: "",
    });

    const itemsPerPage = 5;

    // Initial API loading
    useEffect(() => {
        let isActive = true;

        async function loadDonations() {
            try {
                const response = await api("/donations/my");

                if (!isActive) return;

                const donationData = response.donations || [];

                setDonations(donationData);
                setSelectedDonation(donationData[0] || null);
                setError("");
            } catch (err) {
                if (!isActive) return;

                setError(
                    err.message || "Unable to load donation history."
                );
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        }

        loadDonations();

        return () => {
            isActive = false;
        };
    }, []);

    // Load requests submitted by recipients for this donor's donations.
    useEffect(() => {
        let isActive = true;

        async function loadReceivedRequests() {
            try {
                const response = await api("/requests/received");

                if (isActive) {
                    setReceivedRequests(response.requests || []);
                    setRequestsError("");
                }
            } catch (err) {
                if (isActive) {
                    setRequestsError(
                        err.message || "Unable to load recipient requests."
                    );
                }
            } finally {
                if (isActive) {
                    setRequestsLoading(false);
                }
            }
        }

        loadReceivedRequests();

        return () => {
            isActive = false;
        };
    }, []);

    async function fetchReceivedRequests() {
        try {
            const response = await api("/requests/received");
            setReceivedRequests(response.requests || []);
            setRequestsError("");
        } catch (err) {
            setRequestsError(
                err.message || "Unable to refresh recipient requests."
            );
        }
    }

    async function handleRequestAction(requestId, action) {
        const actionLabel = action === "approve" ? "approve" : "reject";
        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabel} this donation request?`
        );

        if (!confirmed) return;

        try {
            setRequestActionId(requestId);
            setRequestsError("");
            setRequestMessage("");

            const response = await api(`/requests/${requestId}/${action}`, {
                method: "PATCH",
            });

            setRequestMessage(
                response.message || `Request ${actionLabel}d successfully.`
            );

            await Promise.all([
                fetchReceivedRequests(),
                action === "approve" ? fetchDonations() : Promise.resolve(),
            ]);
        } catch (err) {
            setRequestsError(
                err.message || `Unable to ${actionLabel} this request.`
            );
        } finally {
            setRequestActionId(null);
        }
    }

    // Refresh donations after editing or cancelling
    async function fetchDonations() {
        try {
            const response = await api("/donations/my");
            const donationData = response.donations || [];

            setDonations(donationData);
            setError("");

            setSelectedDonation((previous) => {
                if (!previous) {
                    return donationData[0] || null;
                }

                return (
                    donationData.find(
                        (item) => item._id === previous._id
                    ) || donationData[0] || null
                );
            });
        } catch (err) {
            setError(
                err.message || "Unable to refresh donation history."
            );
        }
    }

    // Search, filter and sorting
    const filteredDonations = useMemo(() => {
        let result = [...donations];

        if (search.trim()) {
            const term = search.toLowerCase();

            result = result.filter(
                (item) =>
                    item.foodName?.toLowerCase().includes(term) ||
                    item._id?.toLowerCase().includes(term)
            );
        }

        if (status !== "All") {
            result = result.filter(
                (item) => item.status === status
            );
        }

        if (category !== "All") {
            result = result.filter(
                (item) => item.category === category
            );
        }

        result.sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();

            return sort === "Newest"
                ? dateB - dateA
                : dateA - dateB;
        });

        return result;
    }, [donations, search, status, category, sort]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredDonations.length / itemsPerPage)
    );

    const visibleDonations = filteredDonations.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    // Summary values
    const available = donations.filter(
        (item) => item.status === "available"
    ).length;

    const completed = donations.filter(
        (item) => item.status === "completed"
    ).length;

    const cancelled = donations.filter(
        (item) => item.status === "cancelled"
    ).length;

    // Open edit modal
    function openEdit(item) {
        setEditingDonation(item);

        setEditForm({
            foodName: item.foodName || "",
            category: item.category || "Other",
            description: item.description || "",
            quantity: item.quantity ?? "",
            measurement: item.measurement || "Meals",
            preparationTime: toDateTimeLocal(item.preparationTime),
            collectionDeadline: toDateTimeLocal(item.collectionDeadline),
            temperature: item.temperature || "room",
            pickupAddress: item.pickupAddress || "",
            accessInstructions: item.accessInstructions || "",
        });

        setError("");
        setMessage("");
    }

    // Update edit form
    function handleEditChange(event) {
        const { name, value } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    // Save edited donation
    async function handleEditSubmit(event) {
        event.preventDefault();

        if (
            new Date(editForm.collectionDeadline) <=
            new Date(editForm.preparationTime)
        ) {
            setError(
                "Collection deadline must be after preparation time."
            );
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                ...editForm,
                quantity: Number(editForm.quantity),
                preparationTime: new Date(
                    editForm.preparationTime
                ).toISOString(),
                collectionDeadline: new Date(
                    editForm.collectionDeadline
                ).toISOString(),
            };

            const response = await api(
                `/donations/${editingDonation._id}`,
                {
                    method: "PUT",
                    body: JSON.stringify(payload),
                }
            );

            setEditingDonation(null);

            setMessage(
                response.message || "Donation updated successfully."
            );

            await fetchDonations();
        } catch (err) {
            setError(
                err.message || "Unable to update donation."
            );
        } finally {
            setSaving(false);
        }
    }

    // Cancel donation
    async function handleCancel(item) {
        const confirmed = window.confirm(
            `Are you sure you want to cancel "${item.foodName}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            const response = await api(
                `/donations/${item._id}/cancel`,
                {
                    method: "PATCH",
                }
            );

            setMessage(
                response.message || "Donation cancelled successfully."
            );

            await fetchDonations();
        } catch (err) {
            setError(
                err.message || "Unable to cancel donation."
            );
        }
    }

    // Export donation history as CSV
    function exportCSV() {
        const headings = [
            "Donation ID",
            "Food Name",
            "Category",
            "Quantity",
            "Measurement",
            "Preparation Date",
            "Collection Deadline",
            "Status",
        ];

        const rows = filteredDonations.map((item) => [
            item._id,
            item.foodName,
            item.category,
            item.quantity,
            item.measurement,
            item.preparationTime,
            item.collectionDeadline,
            item.status,
        ]);

        const csv = [headings, ...rows]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value ?? "").replace(/"/g, '""')}"`
                    )
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "sharebite-donation-history.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    }

    // Reset filters
    function resetFilters() {
        setSearch("");
        setStatus("All");
        setCategory("All");
        setSort("Newest");
        setPage(1);
    }

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <DonorSidebar activePage="history" />
            <DonorHeader />

            <main className="ml-20 min-h-screen px-4 pb-10 pt-24 md:px-6 lg:ml-[280px] lg:px-8">
                <div className="mx-auto max-w-[1600px]">

                    {/* Heading */}
                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-[#263A32] md:text-3xl">
                                Donation History
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Track and manage all your food donations.
                            </p>
                        </div>

                        <button
                            onClick={exportCSV}
                            disabled={donations.length === 0}
                            className="flex items-center justify-center gap-2 rounded-lg bg-[#21865B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#196C49] disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-lg">
                                download
                            </span>
                            Export CSV
                        </button>
                    </div>

                    {/* Success message */}
                    {message && (
                        <div className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-800">
                            {message}
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Summary cards */}
                    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Donations"
                            value={donations.length}
                            subtitle="All recorded donations"
                            icon="inventory_2"
                            color="bg-green-100 text-green-700"
                        />

                        <StatCard
                            title="Available Donations"
                            value={available}
                            subtitle="Open for recipients"
                            icon="volunteer_activism"
                            color="bg-green-100 text-green-700"
                        />

                        <StatCard
                            title="Completed Donations"
                            value={completed}
                            subtitle="Successfully completed"
                            icon="check_circle"
                            color="bg-blue-100 text-blue-700"
                        />

                        <StatCard
                            title="Cancelled Donations"
                            value={cancelled}
                            subtitle="Cancelled records"
                            icon="cancel"
                            color="bg-red-100 text-red-700"
                        />
                    </div>

                    {/* Recipient Donation Requests */}
                    <section className="mb-6 overflow-hidden rounded-xl border border-[#EAE7DF] bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-[#263A32]">
                                    Recipient Requests
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Review requests received for your food donations.
                                </p>
                            </div>
                            <span className="w-fit rounded-full bg-[#EAF5EF] px-3 py-1 text-xs font-semibold text-[#21865B]">
                                {receivedRequests.filter((item) => item.status === "pending").length} Pending
                            </span>
                        </div>

                        {requestMessage && (
                            <div className="mx-5 mt-4 rounded-lg bg-green-100 px-3 py-2 text-sm text-green-800">
                                {requestMessage}
                            </div>
                        )}

                        {requestsError && (
                            <div className="mx-5 mt-4 rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">
                                {requestsError}
                                <button
                                    type="button"
                                    onClick={fetchReceivedRequests}
                                    className="ml-2 font-semibold underline"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {requestsLoading ? (
                            <p className="p-8 text-center text-sm text-gray-500">
                                Loading recipient requests...
                            </p>
                        ) : receivedRequests.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="font-medium text-[#263A32]">
                                    No recipient requests yet
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    New requests for your available donations will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {receivedRequests.map((request) => {
                                    const donation = request.donation && typeof request.donation === "object"
                                        ? request.donation
                                        : {};
                                    const recipient = request.recipient && typeof request.recipient === "object"
                                        ? request.recipient
                                        : {};
                                    const isPending = request.status === "pending";
                                    const isBusy = requestActionId === request._id;

                                    return (
                                        <article key={request._id} className="p-5">
                                            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="font-semibold text-[#263A32]">
                                                            {donation.foodName || "Donation details unavailable"}
                                                        </h3>
                                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${requestStatusStyle(request.status)}`}>
                                                            {request.status || "unknown"}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-sm text-gray-600">
                                                        Requested by: <span className="font-semibold text-[#263A32]">{recipient.fullName || recipient.name || "Recipient"}</span>
                                                        {recipient.email ? ` · ${recipient.email}` : ""}
                                                    </p>
                                                    <div className="mt-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                                                        <p><span className="font-medium text-[#405148]">Quantity:</span> {request.requestedQuantity ?? donation.quantity ?? "Not available"} {donation.measurement || ""}</p>
                                                        <p><span className="font-medium text-[#405148]">Category:</span> {donation.category || "Not available"}</p>
                                                        <p><span className="font-medium text-[#405148]">Requested:</span> {formatDateTime(request.createdAt)}</p>
                                                        <p><span className="font-medium text-[#405148]">Collection deadline:</span> {formatDateTime(donation.collectionDeadline)}</p>
                                                    </div>
                                                    {request.message && (
                                                        <div className="mt-3 rounded-lg bg-[#F4F5F3] p-3">
                                                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Recipient message</p>
                                                            <p className="mt-1 whitespace-pre-wrap text-sm text-[#405148]">{request.message}</p>
                                                        </div>
                                                    )}
                                                </div>

                                                {isPending && (
                                                    <div className="flex shrink-0 flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRequestAction(request._id, "approve")}
                                                            disabled={isBusy || requestActionId !== null}
                                                            className="rounded-lg bg-[#21865B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#196C49] disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {isBusy ? "Processing..." : "Approve"}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRequestAction(request._id, "reject")}
                                                            disabled={isBusy || requestActionId !== null}
                                                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Search and filters */}
                    <div className="mb-6 rounded-xl border border-[#EAE7DF] bg-white p-4 shadow-sm">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                            <input
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search food or donation ID..."
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#21865B]"
                            />

                            <select
                                value={status}
                                onChange={(event) => {
                                    setStatus(event.target.value);
                                    setPage(1);
                                }}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
                            >
                                <option value="All">All Statuses</option>

                                {Object.entries(statusLabels).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    )
                                )}
                            </select>

                            <select
                                value={category}
                                onChange={(event) => {
                                    setCategory(event.target.value);
                                    setPage(1);
                                }}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
                            >
                                <option value="All">All Categories</option>

                                {[...new Set(
                                    donations.map((item) => item.category)
                                )].map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={sort}
                                onChange={(event) => setSort(event.target.value)}
                                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
                            >
                                <option value="Newest">Newest First</option>
                                <option value="Oldest">Oldest First</option>
                            </select>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-gray-500">
                                {filteredDonations.length} donation records found
                            </p>

                            <button
                                onClick={resetFilters}
                                className="text-sm font-semibold text-[#21865B] hover:underline"
                            >
                                Reset Filters
                            </button>
                        </div>
                    </div>

                    {/* Donation table */}
                    <div className="overflow-hidden rounded-xl border border-[#EAE7DF] bg-white shadow-sm">
                        {loading ? (
                            <p className="p-10 text-center text-gray-500">
                                Loading donation history...
                            </p>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[900px] text-left">
                                        <thead className="bg-[#F4F5F3] text-xs uppercase text-gray-500">
                                            <tr>
                                                <th className="px-4 py-4">Donation</th>
                                                <th className="px-4 py-4">Quantity</th>
                                                <th className="px-4 py-4">Date</th>
                                                <th className="px-4 py-4">Deadline</th>
                                                <th className="px-4 py-4">Status</th>
                                                <th className="px-4 py-4">Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                            {visibleDonations.map((item) => (
                                                <tr
                                                    key={item._id}
                                                    className={`cursor-pointer transition hover:bg-green-50 ${selectedDonation?._id === item._id
                                                            ? "bg-green-50"
                                                            : ""
                                                        }`}
                                                    onClick={() => setSelectedDonation(item)}
                                                >
                                                    <td className="px-4 py-4">
                                                        <p className="text-sm font-semibold text-[#263A32]">
                                                            {item.foodName}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            #{item._id} · {item.category}
                                                        </p>
                                                    </td>

                                                    <td className="px-4 py-4 text-sm text-gray-700">
                                                        {item.quantity} {item.measurement}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                                                        {formatDate(item.createdAt)}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                                                        {formatDate(item.collectionDeadline)}
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[item.status] ||
                                                                "bg-gray-100 text-gray-600"
                                                                }`}
                                                        >
                                                            {statusLabels[item.status] || item.status}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <button
                                                                onClick={(event) => {
                                                                    event.stopPropagation();
                                                                    setSelectedDonation(item);
                                                                }}
                                                                className="text-sm font-semibold text-[#21865B] hover:underline"
                                                            >
                                                                View
                                                            </button>

                                                            {item.status === "available" && (
                                                                <>
                                                                    <button
                                                                        onClick={(event) => {
                                                                            event.stopPropagation();
                                                                            openEdit(item);
                                                                        }}
                                                                        className="text-sm font-semibold text-blue-600 hover:underline"
                                                                    >
                                                                        Edit
                                                                    </button>

                                                                    <button
                                                                        onClick={(event) => {
                                                                            event.stopPropagation();
                                                                            handleCancel(item);
                                                                        }}
                                                                        className="text-sm font-semibold text-red-600 hover:underline"
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                            {visibleDonations.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan="6"
                                                        className="px-4 py-12 text-center text-sm text-gray-500"
                                                    >
                                                        No donation records found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-4">
                                    <p className="text-xs text-gray-500">
                                        Showing{" "}
                                        {filteredDonations.length === 0
                                            ? 0
                                            : (page - 1) * itemsPerPage + 1}
                                        {" - "}
                                        {Math.min(
                                            page * itemsPerPage,
                                            filteredDonations.length
                                        )}
                                        {" of "}
                                        {filteredDonations.length}
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <button
                                            disabled={page === 1}
                                            onClick={() => setPage((p) => p - 1)}
                                            className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
                                        >
                                            Previous
                                        </button>

                                        <span className="text-sm font-semibold text-[#21865B]">
                                            {page} / {totalPages}
                                        </span>

                                        <button
                                            disabled={page >= totalPages}
                                            onClick={() => setPage((p) => p + 1)}
                                            className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Selected donation details */}
                    {selectedDonation && (
                        <aside className="mt-5 rounded-xl border border-[#EAE7DF] bg-white p-5 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                        Donation Details
                                    </p>

                                    <h2 className="mt-1 text-lg font-bold text-[#263A32]">
                                        {selectedDonation.foodName}
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        ID: {selectedDonation._id}
                                    </p>
                                </div>

                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[selectedDonation.status] ||
                                        "bg-gray-100 text-gray-600"
                                        }`}
                                >
                                    {statusLabels[selectedDonation.status] ||
                                        selectedDonation.status}
                                </span>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <p className="text-gray-500">Category</p>
                                    <p className="font-medium">
                                        {selectedDonation.category}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">Quantity</p>
                                    <p className="font-medium">
                                        {selectedDonation.quantity}{" "}
                                        {selectedDonation.measurement}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">Preparation Time</p>
                                    <p className="font-medium">
                                        {formatDate(selectedDonation.preparationTime)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">Collection Deadline</p>
                                    <p className="font-medium">
                                        {formatDate(selectedDonation.collectionDeadline)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">Temperature</p>
                                    <p className="font-medium">
                                        {selectedDonation.temperature}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-500">Pickup Address</p>
                                    <p className="font-medium">
                                        {selectedDonation.pickupAddress}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 border-t pt-4">
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Description
                                </p>

                                <p className="mt-1 text-sm text-gray-700">
                                    {selectedDonation.description ||
                                        "No description provided."}
                                </p>
                            </div>

                            <div className="mt-4 border-t pt-4">
                                <p className="text-xs font-semibold uppercase text-gray-400">
                                    Allergens
                                </p>

                                <p className="mt-1 text-sm text-gray-700">
                                    {selectedDonation.allergens?.length
                                        ? selectedDonation.allergens.join(", ")
                                        : "None declared"}
                                </p>
                            </div>

                            {selectedDonation.accessInstructions && (
                                <div className="mt-4 border-t pt-4">
                                    <p className="text-xs font-semibold uppercase text-gray-400">
                                        Access Instructions
                                    </p>

                                    <p className="mt-1 text-sm text-gray-700">
                                        {selectedDonation.accessInstructions}
                                    </p>
                                </div>
                            )}
                        </aside>
                    )}

                    <p className="mt-5 text-center text-xs text-gray-400">
                        Your donation records are loaded directly from ShareBite AI.
                    </p>
                </div>
            </main>

            {/* Edit Donation Modal */}
            {editingDonation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                    <div className="my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-[#263A32]">
                                    Edit Donation
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Update your available food donation.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingDonation(null)}
                                className="text-2xl text-gray-500 hover:text-gray-800"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium">
                                        Food Name
                                    </label>

                                    <input
                                        name="foodName"
                                        required
                                        value={editForm.foodName}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Category
                                    </label>

                                    <select
                                        name="category"
                                        required
                                        value={editForm.category}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    >
                                        {categories.map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Quantity
                                    </label>

                                    <input
                                        name="quantity"
                                        type="number"
                                        min="1"
                                        required
                                        value={editForm.quantity}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Measurement
                                    </label>

                                    <select
                                        name="measurement"
                                        value={editForm.measurement}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    >
                                        {measurements.map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Temperature
                                    </label>

                                    <select
                                        name="temperature"
                                        value={editForm.temperature}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    >
                                        <option value="room">Room</option>
                                        <option value="chilled">Chilled</option>
                                        <option value="frozen">Frozen</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Preparation Time
                                    </label>

                                    <input
                                        name="preparationTime"
                                        type="datetime-local"
                                        required
                                        value={editForm.preparationTime}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">
                                        Collection Deadline
                                    </label>

                                    <input
                                        name="collectionDeadline"
                                        type="datetime-local"
                                        required
                                        value={editForm.collectionDeadline}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium">
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        rows="3"
                                        value={editForm.description}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium">
                                        Pickup Address
                                    </label>

                                    <input
                                        name="pickupAddress"
                                        required
                                        value={editForm.pickupAddress}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium">
                                        Access Instructions
                                    </label>

                                    <textarea
                                        name="accessInstructions"
                                        rows="2"
                                        value={editForm.accessInstructions}
                                        onChange={handleEditChange}
                                        className="w-full rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setEditingDonation(null)}
                                    className="rounded-lg border px-4 py-2 text-sm font-medium"
                                >
                                    Close
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-[#21865B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#196C49] disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DonationHistory;
