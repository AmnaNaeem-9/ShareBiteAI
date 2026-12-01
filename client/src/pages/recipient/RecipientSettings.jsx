
import { useEffect, useState } from "react";
import RecipientSidebar from "../../components/recipient/RecipientSidebar";
import api from "../../services/api";

const defaultSettings = {
    notifications: {
        newFood: true,
        requestUpdates: true,
        accepted: true,
        pickupReminders: true,
        recommendations: true,
        weeklySummary: false,
    },
    channels: {
        email: true,
        inApp: true,
        sms: false,
    },
    categories: ["Vegetables", "Fruits", "Bakery", "Grains", "Prepared Meals"],
    dietary: ["Vegetarian", "Halal", "No Restrictions"],
    distance: 8,
    shelfLife: "24",
    language: "en-US",
    timezone: "Asia/Karachi",
    emailRhythm: "consolidated",
};

const notificationItems = [
    ["newFood", "New Available Food", "When suitable surplus food is available."],
    ["requestUpdates", "Request Status Updates", "When a donor responds to your requests."],
    ["accepted", "Accepted Donation Alerts", "When one of your requests is accepted."],
    ["pickupReminders", "Pickup Reminders", "Reminders before scheduled pickups."],
    ["recommendations", "Food Matching Recommendations", "When matching food recommendations are available."],
    ["weeklySummary", "Weekly Activity Summary", "A weekly summary of your activity."],
];

const categories = [
    "Vegetables",
    "Fruits",
    "Dairy",
    "Bakery",
    "Grains",
    "Prepared Meals",
    "Other",
];

const diets = [
    "Vegetarian",
    "Vegan",
    "Halal",
    "Gluten-Free",
    "No Restrictions",
];

function Section({ title, description, children }) {
    return (
        <section className="rounded-xl border border-[#E8EEE9] bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4">
                <h2 className="text-base font-semibold text-[#263A32]">
                    {title}
                </h2>

                {description && (
                    <p className="mt-1 text-xs text-[#718078]">
                        {description}
                    </p>
                )}
            </div>

            {children}
        </section>
    );
}

function Toggle({ checked, onChange, label, disabled = false }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-[#21865B]" : "bg-[#D8DED9]"
                }`}
        >
            <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"
                    }`}
            />
        </button>
    );
}

function ChoiceChips({ options, selected, onToggle, disabled = false }) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const active = selected.includes(option);

                return (
                    <button
                        type="button"
                        key={option}
                        aria-pressed={active}
                        disabled={disabled}
                        onClick={() => onToggle(option)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${active
                                ? "border-[#21865B] bg-[#EAF5EF] text-[#176343]"
                                : "border-[#E3EAE5] bg-white text-[#59665F] hover:border-[#21865B]"
                            }`}
                    >
                        {active ? "✓ " : "+ "}
                        {option}
                    </button>
                );
            })}
        </div>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
    disabled = false,
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-[#263A32]">
            {label}

            <select
                value={value}
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-lg border border-[#E3EAE5] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#21865B] focus:ring-2 focus:ring-[#EAF5EF] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {options.map(([optionValue, optionLabel]) => (
                    <option key={optionValue} value={optionValue}>
                        {optionLabel}
                    </option>
                ))}
            </select>
        </label>
    );
}

export default function RecipientSettings() {
    const [settings, setSettings] = useState(defaultSettings);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState("");

    // ==========================================
    // LOAD SETTINGS FROM BACKEND
    // ==========================================

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api("/settings");

                const data = response.settings || {};

                setSettings({
                    ...defaultSettings,
                    ...data,

                    notifications: {
                        ...defaultSettings.notifications,
                        ...(data.notifications || {}),
                    },

                    channels: {
                        ...defaultSettings.channels,
                        ...(data.channels || {}),
                    },

                    categories: data.categories ?? defaultSettings.categories,
                    dietary: data.dietary ?? defaultSettings.dietary,

                    distance: data.distance ?? defaultSettings.distance,

                    // Backend stores shelfLife as a number.
                    // The select input uses a string.
                    shelfLife: String(
                        data.shelfLife ?? defaultSettings.shelfLife
                    ),

                    language: data.language ?? defaultSettings.language,
                    timezone: data.timezone ?? defaultSettings.timezone,
                    emailRhythm: data.emailRhythm ?? defaultSettings.emailRhythm,
                });
            } catch (err) {
                console.error("Failed to load recipient settings:", err);
                setError(err.message || "Failed to load settings.");
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    // ==========================================
    // UPDATE SETTINGS
    // ==========================================

    const update = (group, key, value) => {
        setSettings((current) => ({
            ...current,
            [group]: {
                ...current[group],
                [key]: value,
            },
        }));

        setSaved(false);
        setError("");
    };

    const updateField = (key, value) => {
        setSettings((current) => ({
            ...current,
            [key]: value,
        }));

        setSaved(false);
        setError("");
    };

    // ==========================================
    // UPDATE FOOD CATEGORY / DIETARY ARRAYS
    // ==========================================

    const toggleArrayValue = (key, value) => {
        setSettings((current) => {
            const selected = current[key];

            return {
                ...current,
                [key]: selected.includes(value)
                    ? selected.filter((item) => item !== value)
                    : [...selected, value],
            };
        });

        setSaved(false);
        setError("");
    };

    // ==========================================
    // SAVE SETTINGS TO BACKEND
    // ==========================================

    const handleSave = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setSaved(false);
            setError("");

            const payload = {
                notifications: settings.notifications,
                channels: settings.channels,
                categories: settings.categories,
                dietary: settings.dietary,
                distance: Number(settings.distance),
                shelfLife: Number(settings.shelfLife),
                language: settings.language,
                timezone: settings.timezone,
                emailRhythm: settings.emailRhythm,
            };

            const response = await api("/settings", {
                method: "PUT",
                body: JSON.stringify(payload),
            });

            const data = response.settings || {};

            setSettings((current) => ({
                ...current,
                ...data,

                notifications: {
                    ...current.notifications,
                    ...(data.notifications || {}),
                },

                channels: {
                    ...current.channels,
                    ...(data.channels || {}),
                },

                shelfLife: String(
                    data.shelfLife ?? current.shelfLife
                ),
            }));

            setSaved(true);
        } catch (err) {
            console.error("Failed to save recipient settings:", err);
            setError(err.message || "Failed to save settings.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // RESET SETTINGS
    // ==========================================

    const handleReset = () => {
        setSettings({
            ...defaultSettings,
            notifications: { ...defaultSettings.notifications },
            channels: { ...defaultSettings.channels },
            categories: [...defaultSettings.categories],
            dietary: [...defaultSettings.dietary],
        });

        setSaved(false);
        setError("");
    };

    const isDisabled = loading || saving;

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <RecipientSidebar activePage="settings" />

            <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-[280px] lg:px-8">
                <div className="mx-auto max-w-5xl">

                    {/* PAGE HEADER */}

                    <header className="mb-5">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#21865B]">
                            Recipient Portal
                        </p>

                        <h1 className="text-2xl font-bold text-[#263A32]">
                            Settings
                        </h1>

                        <p className="mt-1 text-sm text-[#68756E]">
                            Manage your notifications and account preferences.
                        </p>
                    </header>

                    {/* LOADING */}

                    {loading && (
                        <div className="mb-4 rounded-lg border border-[#E8EEE9] bg-white p-4 text-sm text-[#21865B]">
                            Loading your settings...
                        </div>
                    )}

                    {/* ERROR */}

                    {error && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSave} className="space-y-4">

                        {/* NOTIFICATION PREFERENCES */}

                        <Section
                            title="Notification Preferences"
                            description="Choose which updates you want to receive."
                        >
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {notificationItems.map(
                                    ([key, title, description]) => (
                                        <div
                                            key={key}
                                            className="flex items-center justify-between gap-4 rounded-lg bg-[#FFF8EC] p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-[#263A32]">
                                                    {title}
                                                </p>

                                                <p className="mt-0.5 text-xs text-[#718078]">
                                                    {description}
                                                </p>
                                            </div>

                                            <Toggle
                                                checked={settings.notifications[key]}
                                                onChange={(value) =>
                                                    update("notifications", key, value)
                                                }
                                                label={title}
                                                disabled={isDisabled}
                                            />
                                        </div>
                                    )
                                )}
                            </div>
                        </Section>

                        {/* NOTIFICATION CHANNELS */}

                        <Section
                            title="Notification Channels"
                            description="Select how you prefer to receive notifications."
                        >
                            <div className="space-y-2">
                                {[
                                    ["email", "Email Notifications", "Receive updates by email."],
                                    ["inApp", "In-App Notifications", "See updates in your ShareBite dashboard."],
                                    ["sms", "SMS Notifications", "Receive important alerts by text message."],
                                ].map(([key, title, description]) => (
                                    <div
                                        key={key}
                                        className="flex items-center justify-between gap-4 rounded-lg border border-[#E8EEE9] p-3"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-[#263A32]">
                                                {title}
                                            </p>

                                            <p className="mt-0.5 text-xs text-[#718078]">
                                                {description}
                                            </p>
                                        </div>

                                        <Toggle
                                            checked={settings.channels[key]}
                                            onChange={(value) =>
                                                update("channels", key, value)
                                            }
                                            label={title}
                                            disabled={isDisabled}
                                        />
                                    </div>
                                ))}
                            </div>
                        </Section>

                        {/* FOOD MATCHING PREFERENCES */}

                        <Section
                            title="Food Matching Preferences"
                            description="These preferences help prioritize suitable food donations. Food safety checks are always required."
                        >
                            <div className="space-y-5">

                                <div>
                                    <p className="mb-2 text-sm font-medium text-[#263A32]">
                                        Preferred Food Categories
                                    </p>

                                    <ChoiceChips
                                        options={categories}
                                        selected={settings.categories}
                                        onToggle={(value) =>
                                            toggleArrayValue("categories", value)
                                        }
                                        disabled={isDisabled}
                                    />
                                </div>

                                <div>
                                    <p className="mb-2 text-sm font-medium text-[#263A32]">
                                        Dietary Requirements
                                    </p>

                                    <ChoiceChips
                                        options={diets}
                                        selected={settings.dietary}
                                        onToggle={(value) =>
                                            toggleArrayValue("dietary", value)
                                        }
                                        disabled={isDisabled}
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <label className="flex flex-col gap-2 text-sm font-medium text-[#263A32]">
                                        Preferred Matching Distance

                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="3"
                                                max="20"
                                                step="1"
                                                disabled={isDisabled}
                                                value={settings.distance}
                                                onChange={(event) =>
                                                    updateField(
                                                        "distance",
                                                        Number(event.target.value)
                                                    )
                                                }
                                                className="w-full accent-[#21865B] disabled:opacity-50"
                                            />

                                            <span className="w-16 shrink-0 text-right text-sm font-semibold text-[#21865B]">
                                                {settings.distance} miles
                                            </span>
                                        </div>
                                    </label>

                                    <SelectField
                                        label="Minimum Remaining Shelf Life"
                                        value={settings.shelfLife}
                                        disabled={isDisabled}
                                        onChange={(value) =>
                                            updateField("shelfLife", value)
                                        }
                                        options={[
                                            ["12", "At least 12 hours"],
                                            ["24", "At least 24 hours"],
                                            ["48", "At least 48 hours"],
                                            ["72", "At least 72 hours"],
                                        ]}
                                    />
                                </div>

                                <p className="rounded-lg border border-[#F3D9A8] bg-[#FFF7E8] px-3 py-2.5 text-xs leading-relaxed text-[#76531C]">
                                    Food matching preferences do not replace food safety requirements. Check food condition and temperature before accepting or collecting any donation.
                                </p>
                            </div>
                        </Section>

                        {/* ACCOUNT PREFERENCES */}

                        <Section
                            title="Account Preferences"
                            description="Set your language, time zone, and email frequency."
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                <SelectField
                                    label="Preferred Language"
                                    value={settings.language}
                                    disabled={isDisabled}
                                    onChange={(value) =>
                                        updateField("language", value)
                                    }
                                    options={[
                                        ["en-US", "English"],
                                        ["ur", "Urdu"],
                                        ["es", "Spanish"],
                                        ["fr", "French"],
                                    ]}
                                />

                                <SelectField
                                    label="Time Zone"
                                    value={settings.timezone}
                                    disabled={isDisabled}
                                    onChange={(value) =>
                                        updateField("timezone", value)
                                    }
                                    options={[
                                        ["Asia/Karachi", "Pakistan Standard Time (UTC+05:00)"],
                                        ["Asia/Dubai", "Gulf Standard Time (UTC+04:00)"],
                                        ["Europe/London", "United Kingdom (UTC+00:00)"],
                                        ["America/New_York", "Eastern Time (UTC-05:00)"],
                                    ]}
                                />

                                <SelectField
                                    label="Email Delivery Frequency"
                                    value={settings.emailRhythm}
                                    disabled={isDisabled}
                                    onChange={(value) =>
                                        updateField("emailRhythm", value)
                                    }
                                    options={[
                                        ["consolidated", "Daily Digest"],
                                        ["instant", "Instant Emails"],
                                        ["summary_only", "Weekly Summary"],
                                    ]}
                                />
                            </div>
                        </Section>

                        {/* SAVE AND RESET */}

                        <div className="flex flex-col-reverse items-center justify-between gap-3 rounded-xl border border-[#E8EEE9] bg-white p-4 shadow-sm sm:flex-row">

                            <p className={`text-sm ${saved
                                    ? "font-medium text-[#21865B]"
                                    : "text-[#718078]"
                                }`}>
                                {saving
                                    ? "Saving your settings..."
                                    : saved
                                        ? "Settings saved successfully!"
                                        : "Review your preferences before saving."}
                            </p>

                            <div className="flex w-full gap-2 sm:w-auto">

                                <button
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={handleReset}
                                    className="flex-1 rounded-lg border border-[#DCE5DE] px-4 py-2.5 text-sm font-semibold text-[#405047] hover:bg-[#F4F7F4] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                                >
                                    Reset to Default
                                </button>

                                <button
                                    type="submit"
                                    disabled={isDisabled}
                                    className="flex-1 rounded-lg bg-[#21865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176D49] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>
                        </div>

                    </form>
                </div>
            </main>
        </div>
    );
}
