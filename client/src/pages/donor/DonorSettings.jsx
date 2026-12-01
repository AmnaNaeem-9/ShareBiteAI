
import { useEffect, useState } from "react";
import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

const DEFAULT_SETTINGS = {
    matchingRadius: 5,
    minimumRating: 4.0,
    notifications: {
        newRequests: true,
        requestUpdates: true,
        pickupReminders: true,
        email: true,
        inApp: true,
        sms: false,
        weeklySummary: false,
    },
};

function SectionHeading({ icon, title, description }) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#21865B]">
                <span className="material-symbols-outlined">{icon}</span>
            </div>
            <div>
                <h2 className="text-lg font-bold text-[#263A32]">{title}</h2>
                <p className="mt-1 text-sm text-[#64736B]">{description}</p>
            </div>
        </div>
    );
}

function Toggle({ checked, onChange, label, description }) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <div>
                <p className="text-sm font-semibold text-[#263A32]">{label}</p>
                {description && (
                    <p className="mt-1 text-xs text-[#718078]">{description}</p>
                )}
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? "bg-[#21865B]" : "bg-gray-300"
                }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                        checked ? "left-6" : "left-1"
                    }`}
                />
            </button>
        </div>
    );
}

function SettingCard({ children }) {
    return (
        <section className="rounded-2xl border border-[#EAF5EF] bg-white p-5 shadow-sm sm:p-6">
            {children}
        </section>
    );
}

export default function DonorSettings() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load settings from backend
    useEffect(() => {
        const loadSettings = async () => {
            try {
                setError("");

                const response = await api("/settings");

                setSettings({
                    ...DEFAULT_SETTINGS,
                    ...response.settings,
                    notifications: {
                        ...DEFAULT_SETTINGS.notifications,
                        ...(response.settings?.notifications || {}),
                    },
                });
            } catch (error) {
                setError(error.message || "Failed to load settings.");
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, []);

    // Update notification preferences
    const updateNotification = (key, value) => {
        setSettings((current) => ({
            ...current,
            notifications: {
                ...current.notifications,
                [key]: value,
            },
        }));

        setSaved(false);
        setError("");
    };

    // Reset settings to defaults
    const handleReset = () => {
        setSettings({
            ...DEFAULT_SETTINGS,
            notifications: { ...DEFAULT_SETTINGS.notifications },
        });

        setSaved(false);
        setError("");
    };

    // Save settings to backend
    const handleSave = async () => {
        try {
            setSaving(true);
            setError("");
            setSaved(false);

            const payload = {
                matchingRadius: settings.matchingRadius,
                minimumRating: Number(settings.minimumRating),
                notifications: settings.notifications,
            };

            const response = await api("/settings", {
                method: "PUT",
                body: JSON.stringify(payload),
            });

            setSaved(true);

            if (response.settings) {
                setSettings((current) => ({
                    ...current,
                    matchingRadius:
                        response.settings.matchingRadius ?? current.matchingRadius,
                    minimumRating:
                        response.settings.minimumRating ?? current.minimumRating,
                    notifications: {
                        ...current.notifications,
                        ...(response.settings.notifications || {}),
                    },
                }));
            }
        } catch (error) {
            setError(error.message || "Failed to save settings.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <DonorSidebar activePage="settings" />

            <div className="ml-20 min-h-screen lg:ml-[280px]">
                <DonorHeader />

                <main className="px-4 pb-10 pt-24 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-5xl">

                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="mb-2 inline-flex rounded-full bg-[#EAF5EF] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#21865B]">
                                    Donor preferences
                                </p>

                                <h1 className="text-2xl font-extrabold tracking-tight text-[#263A32] sm:text-3xl">
                                    Settings
                                </h1>

                                <p className="mt-2 max-w-2xl text-sm text-[#64736B]">
                                    Manage your food matching preferences and choose how you receive donation updates.
                                </p>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    disabled={loading || saving}
                                    className="rounded-lg border border-[#DCE8E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#405148] transition hover:bg-[#F4F5F3] disabled:opacity-50"
                                >
                                    Reset
                                </button>

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={loading || saving}
                                    className="rounded-lg bg-[#21865B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B6E4A] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </div>

                        {loading && (
                            <div className="mb-5 rounded-xl bg-white p-4 text-sm text-[#64736B]">
                                Loading your settings...
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        {saved && (
                            <div
                                role="status"
                                className="mb-5 rounded-xl border border-[#B8DEC8] bg-[#EAF5EF] px-4 py-3 text-sm font-medium text-[#176342]"
                            >
                                Your settings have been saved successfully.
                            </div>
                        )}

                        <div className="space-y-5">

                            {/* Food Matching Preferences */}
                            <SettingCard>
                                <SectionHeading
                                    icon="auto_awesome"
                                    title="Food Matching Preferences"
                                    description="Choose which nearby recipient organizations can be considered for your available donations."
                                />

                                <div className="mt-6 grid gap-6 md:grid-cols-2">
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <label
                                                htmlFor="radius"
                                                className="text-sm font-semibold text-[#263A32]"
                                            >
                                                Matching distance
                                            </label>

                                            <span className="rounded-lg bg-[#EAF5EF] px-3 py-1 text-sm font-bold text-[#21865B]">
                                                {settings.matchingRadius} miles
                                            </span>
                                        </div>

                                        <input
                                            id="radius"
                                            type="range"
                                            min="1"
                                            max="15"
                                            value={settings.matchingRadius}
                                            disabled={loading}
                                            onChange={(event) => {
                                                setSettings((current) => ({
                                                    ...current,
                                                    matchingRadius: Number(event.target.value),
                                                }));
                                                setSaved(false);
                                            }}
                                            className="w-full accent-[#21865B]"
                                        />

                                        <div className="mt-1 flex justify-between text-xs text-[#718078]">
                                            <span>1 mile</span>
                                            <span>15 miles</span>
                                        </div>

                                        <p className="mt-2 text-xs text-[#718078]">
                                            This is a preference for matching, not a guaranteed pickup distance.
                                        </p>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="rating"
                                            className="mb-2 block text-sm font-semibold text-[#263A32]"
                                        >
                                            Minimum recipient rating
                                        </label>

                                        <select
                                            id="rating"
                                            value={settings.minimumRating}
                                            disabled={loading}
                                            onChange={(event) => {
                                                setSettings((current) => ({
                                                    ...current,
                                                    minimumRating: Number(event.target.value),
                                                }));
                                                setSaved(false);
                                            }}
                                            className="w-full rounded-lg border border-[#DCE5DE] bg-white px-3 py-2.5 text-sm text-[#263A32] outline-none focus:border-[#21865B] focus:ring-2 focus:ring-[#EAF5EF]"
                                        >
                                            <option value="3">3.0+ rating</option>
                                            <option value="3.5">3.5+ rating</option>
                                            <option value="4">4.0+ rating</option>
                                            <option value="4.5">4.5+ rating</option>
                                        </select>

                                        <p className="mt-2 text-xs text-[#718078]">
                                            Recipient eligibility and food-safety checks must still be verified separately.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-xl bg-[#FFF8EC] p-4">
                                    <div className="flex items-start gap-2">
                                        <span className="material-symbols-outlined mt-0.5 text-[#C18419]">
                                            info
                                        </span>
                                        <p className="text-xs leading-5 text-[#67583D]">
                                            These preferences help prioritize possible matches. They do not automatically approve requests or bypass food-safety requirements.
                                        </p>
                                    </div>
                                </div>
                            </SettingCard>

                            {/* Notifications */}
                            <SettingCard>
                                <SectionHeading
                                    icon="notifications"
                                    title="Notifications"
                                    description="Select the updates you want to receive about your donations."
                                />

                                <div className="mt-4 divide-y divide-[#F0F3F0]">
                                    <Toggle
                                        label="New donation requests"
                                        description="When an organization requests one of your donations."
                                        checked={settings.notifications.newRequests}
                                        onChange={(value) => updateNotification("newRequests", value)}
                                    />

                                    <Toggle
                                        label="Request status updates"
                                        description="When a request is accepted, declined, or cancelled."
                                        checked={settings.notifications.requestUpdates}
                                        onChange={(value) => updateNotification("requestUpdates", value)}
                                    />

                                    <Toggle
                                        label="Pickup reminders"
                                        description="Reminders about upcoming collection times."
                                        checked={settings.notifications.pickupReminders}
                                        onChange={(value) => updateNotification("pickupReminders", value)}
                                    />

                                    <Toggle
                                        label="Weekly impact summary"
                                        description="A weekly overview of your donation activity."
                                        checked={settings.notifications.weeklySummary}
                                        onChange={(value) => updateNotification("weeklySummary", value)}
                                    />
                                </div>

                                <div className="mt-5 border-t border-[#F0F3F0] pt-4">
                                    <h3 className="text-sm font-semibold text-[#263A32]">
                                        Delivery channels
                                    </h3>

                                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                                        {[
                                            ["email", "Email"],
                                            ["inApp", "In-app"],
                                            ["sms", "SMS"],
                                        ].map(([key, label]) => (
                                            <label
                                                key={key}
                                                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAF0EB] px-3 py-3 text-sm text-[#405148]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={settings.notifications[key]}
                                                    disabled={loading}
                                                    onChange={(event) =>
                                                        updateNotification(key, event.target.checked)
                                                    }
                                                    className="h-4 w-4 accent-[#21865B]"
                                                />
                                                {label}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </SettingCard>

                            {/* Account & Security */}
                            <SettingCard>
                                <SectionHeading
                                    icon="lock"
                                    title="Account & Security"
                                    description="Keep your donor account details and access secure."
                                />

                                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-[#263A32]">
                                            Password
                                        </p>
                                        <p className="mt-1 text-xs text-[#718078]">
                                            Update your account password regularly.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            window.alert("Change Password feature will be connected next.")
                                        }
                                        className="rounded-lg border border-[#DCE8E0] px-4 py-2 text-sm font-semibold text-[#21865B] transition hover:bg-[#EAF5EF]"
                                    >
                                        Change password
                                    </button>
                                </div>

                                <p className="mt-4 rounded-lg bg-[#F4F5F3] px-3 py-3 text-xs leading-5 text-[#64736B]">
                                    Your account preferences are saved to your ShareBite AI account.
                                </p>
                            </SettingCard>
                        </div>

                        <p className="mt-5 text-center text-xs text-[#849188]">
                            Your preferences are saved securely to your ShareBite AI account.
                        </p>
                    </div>
                </main>
            </div>
        </div>
    );
}
