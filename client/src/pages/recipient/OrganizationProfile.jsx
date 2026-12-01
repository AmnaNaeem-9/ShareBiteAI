
import { useEffect, useState } from "react";
import RecipientSidebar from "../../components/recipient/RecipientSidebar";
import api from "../../services/api";

const foodCategories = [
    "Vegetables",
    "Fruits",
    "Dairy",
    "Bakery",
    "Grains",
    "Prepared Meals",
    "Other",
];

const dietaryOptions = [
    "Vegetarian",
    "Vegan",
    "Halal",
    "Gluten-Free",
    "No Restrictions",
];

const pickupDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const storageOptions = [
    "Refrigeration (4°C)",
    "Freezer (-18°C)",
    "Dry Storage (Ambient)",
];

const initialProfile = {
    organizationName: "",
    organizationType: "NGO",
    organizationEmail: "",
    contactNumber: "",
    website: "",
    city: "",
    address: "",
    description: "",
    contactName: "",
    contactRole: "",
    contactEmail: "",
    contactPhone: "",
    categories: [],
    preferredFood: "",
    quantity: "",
    unit: "kg",
    dietary: [],
    specialRequirements: "",
    additionalNotes: "",
    pickupTime: "",
    days: [],
    storage: [],
    pickupInstructions: "",
};

function toArray(value) {
    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim()) {
        return value.split(",").map((item) => item.trim()).filter(Boolean);
    }

    return [];
}

// Convert backend organization data into frontend form data
function mapOrganizationToProfile(organization) {
    const notes = organization.specialNotes || "";
    const noteParts = notes.split("\n");

    return {
        ...initialProfile,

        organizationName: organization.organizationName || "",
        organizationType: organization.organizationType || "NGO",
        organizationEmail: organization.organizationEmail || "",
        contactNumber: organization.phone || "",
        website: organization.website || "",
        city: organization.city || "",
        address: organization.address || "",
        description: organization.description || "",

        contactName: organization.contactName || "",
        contactRole: organization.contactRole || "",
        contactEmail: organization.contactEmail || "",
        contactPhone: organization.contactPhone || "",

        categories: toArray(organization.requiredFoodCategories),
        preferredFood: organization.preferredFoodTypes || "",

        // Backend stores requiredQuantity as a Number
        quantity: organization.requiredQuantity?.toString() || "",
        unit: "kg",

        // Backend stores dietaryRequirements as a String
        dietary: toArray(organization.dietaryRequirements),

        specialRequirements: noteParts[0] || "",
        additionalNotes: noteParts[1] || "",

        pickupTime: organization.pickupHours || "",
        days: toArray(organization.pickupDays),
        storage: toArray(organization.storage),

        pickupInstructions: noteParts[2] || "",
    };
}

// Convert frontend form data into backend-compatible data
function mapProfileToPayload(profile) {
    const notes = [
        profile.specialRequirements,
        profile.additionalNotes,
        profile.pickupInstructions,
    ].filter((item) => item.trim());

    return {
        organizationName: profile.organizationName.trim(),
        organizationType: profile.organizationType,
        organizationEmail: profile.organizationEmail.trim(),
        phone: profile.contactNumber.trim(),
        website: profile.website.trim(),
        city: profile.city.trim(),
        address: profile.address.trim(),
        description: profile.description.trim(),

        contactName: profile.contactName.trim(),
        contactRole: profile.contactRole.trim(),
        contactEmail: profile.contactEmail.trim(),
        contactPhone: profile.contactPhone.trim(),

        requiredFoodCategories: profile.categories,
        preferredFoodTypes: profile.preferredFood.trim(),

        // Number expected by MongoDB schema
        requiredQuantity: Number(profile.quantity) || 0,

        // String expected by MongoDB schema
        dietaryRequirements: profile.dietary.join(", "),

        specialNotes: notes.join("\n"),

        pickupHours: profile.pickupTime,
        pickupDays: profile.days.join(", "),
        storage: profile.storage.join(", "),
    };
}

function FormField({ label, children, className = "" }) {
    return (
        <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
            <label className="text-sm font-medium text-[#263A32]">
                {label}
            </label>
            {children}
        </div>
    );
}

function TextInput({
    value,
    onChange,
    type = "text",
    placeholder = "",
}) {
    return (
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full rounded-lg border border-[#E3EAE5] bg-white px-3 py-2.5 text-sm text-[#263A32] outline-none transition focus:border-[#21865B] focus:ring-2 focus:ring-[#EAF5EF]"
        />
    );
}

function TextArea({ value, onChange, rows = 3 }) {
    return (
        <textarea
            value={value}
            onChange={onChange}
            rows={rows}
            className="w-full resize-y rounded-lg border border-[#E3EAE5] bg-white px-3 py-2.5 text-sm text-[#263A32] outline-none transition focus:border-[#21865B] focus:ring-2 focus:ring-[#EAF5EF]"
        />
    );
}

function ChoiceGroup({ options, selected, onToggle }) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((option) => {
                const active = selected.includes(option);

                return (
                    <button
                        key={option}
                        type="button"
                        onClick={() => onToggle(option)}
                        aria-pressed={active}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${active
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

function Section({ title, number, children }) {
    return (
        <section className="rounded-xl border border-[#E8EEE9] bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-[#263A32]">
                    {title}
                </h2>

                <span className="text-[11px] font-semibold tracking-wide text-[#8A968F]">
                    {number}
                </span>
            </div>

            {children}
        </section>
    );
}

export default function OrganizationProfile() {
    const [profile, setProfile] = useState(initialProfile);
    const [saved, setSaved] = useState(false);
    const [hasProfile, setHasProfile] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Load logged-in recipient's organization profile
    useEffect(() => {
        let isMounted = true;

        const loadProfile = async () => {
            try {
                const response = await api("/organizations/my");

                if (!isMounted) return;

                if (response.organization) {
                    setProfile(
                        mapOrganizationToProfile(response.organization)
                    );
                    setHasProfile(true);
                } else {
                    setProfile(initialProfile);
                    setHasProfile(false);
                }
            } catch (error) {
                if (!isMounted) return;

                if (error.message?.toLowerCase().includes("not found")) {
                    setProfile(initialProfile);
                    setHasProfile(false);
                } else {
                    setErrorMessage(
                        error.message || "Unable to load organization profile."
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    // Update form fields
    const update = (field, value) => {
        setProfile((current) => ({
            ...current,
            [field]: value,
        }));

        setSaved(false);
        setSuccessMessage("");
    };

    // Select or unselect multiple options
    const toggleChoice = (field, value) => {
        const current = profile[field];

        update(
            field,
            current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value]
        );
    };

    // Reload saved profile when Reset is clicked
    const loadSavedProfile = async () => {
        try {
            setIsLoading(true);

            const response = await api("/organizations/my");

            if (response.organization) {
                setProfile(
                    mapOrganizationToProfile(response.organization)
                );
            }
        } catch (error) {
            setErrorMessage(
                error.message || "Unable to reload organization profile."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setErrorMessage("");
        setSuccessMessage("");
        setSaved(false);

        if (hasProfile) {
            loadSavedProfile();
        } else {
            setProfile(initialProfile);
        }
    };

    // Create or update organization profile
    const handleSubmit = async (event) => {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        if (!profile.organizationName.trim()) {
            setErrorMessage("Please enter your organization name.");
            return;
        }

        if (
            profile.quantity.trim() &&
            (!Number.isFinite(Number(profile.quantity)) ||
                Number(profile.quantity) < 0)
        ) {
            setErrorMessage("Please enter a valid required quantity.");
            return;
        }

        try {
            setIsSaving(true);

            const payload = mapProfileToPayload(profile);

            const response = hasProfile
                ? await api("/organizations/my", {
                    method: "PUT",
                    body: JSON.stringify(payload),
                })
                : await api("/organizations", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });

            if (response.organization) {
                setProfile(
                    mapOrganizationToProfile(response.organization)
                );
            }

            setHasProfile(true);
            setSaved(true);

            setSuccessMessage(
                response.message || "Organization profile saved successfully."
            );
        } catch (error) {
            setErrorMessage(
                error.message || "Unable to save organization profile."
            );
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FFF8EC]">
                <RecipientSidebar activePage="profile" />

                <main className="flex min-h-screen items-center justify-center px-4 lg:ml-[280px]">
                    <p className="text-sm font-medium text-[#21865B]">
                        Loading organization profile...
                    </p>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <RecipientSidebar activePage="profile" />

            <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-[280px] lg:px-8">
                <div className="mx-auto max-w-5xl">

                    {/* Page Header */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#718078]">
                                Recipient account
                            </p>

                            <h1 className="text-2xl font-bold text-[#263A32]">
                                Organization Profile
                            </h1>

                            <p className="mt-1 text-sm text-[#68756E]">
                                Manage your organization, food needs, and pickup details.
                            </p>
                        </div>

                        <span className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-xs font-semibold text-[#21865B]">
                            Recipient
                        </span>
                    </div>

                    {/* Error Message */}
                    {errorMessage && (
                        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {errorMessage}
                        </div>
                    )}

                    {/* Success Message */}
                    {successMessage && (
                        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                            {successMessage}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Organization Information */}
                        <Section
                            title="Organization Information"
                            number="01 / IDENTITY"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <FormField label="Organization Name">
                                    <TextInput
                                        value={profile.organizationName}
                                        onChange={(e) =>
                                            update("organizationName", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Organization Type">
                                    <select
                                        value={profile.organizationType}
                                        onChange={(e) =>
                                            update("organizationType", e.target.value)
                                        }
                                        className="w-full rounded-lg border border-[#E3EAE5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#21865B]"
                                    >
                                        {[
                                            "NGO",
                                            "Charity",
                                            "Shelter",
                                            "Food Bank",
                                            "Community Kitchen",
                                            "Other",
                                        ].map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Organization Email">
                                    <TextInput
                                        type="email"
                                        value={profile.organizationEmail}
                                        onChange={(e) =>
                                            update("organizationEmail", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Contact Number">
                                    <TextInput
                                        value={profile.contactNumber}
                                        onChange={(e) =>
                                            update("contactNumber", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Website (optional)">
                                    <TextInput
                                        value={profile.website}
                                        onChange={(e) =>
                                            update("website", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="City">
                                    <TextInput
                                        value={profile.city}
                                        onChange={(e) =>
                                            update("city", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField
                                    label="Written Address"
                                    className="sm:col-span-2"
                                >
                                    <TextInput
                                        value={profile.address}
                                        onChange={(e) =>
                                            update("address", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField
                                    label="Organization Description"
                                    className="sm:col-span-2"
                                >
                                    <TextArea
                                        value={profile.description}
                                        onChange={(e) =>
                                            update("description", e.target.value)
                                        }
                                    />
                                </FormField>
                            </div>
                        </Section>

                        {/* Contact Person */}
                        <Section
                            title="Contact Person"
                            number="02 / PRIMARY CONTACT"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <FormField label="Contact Person Name">
                                    <TextInput
                                        value={profile.contactName}
                                        onChange={(e) =>
                                            update("contactName", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Designation / Role">
                                    <TextInput
                                        value={profile.contactRole}
                                        onChange={(e) =>
                                            update("contactRole", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Contact Person Email">
                                    <TextInput
                                        type="email"
                                        value={profile.contactEmail}
                                        onChange={(e) =>
                                            update("contactEmail", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Contact Person Phone Number">
                                    <TextInput
                                        value={profile.contactPhone}
                                        onChange={(e) =>
                                            update("contactPhone", e.target.value)
                                        }
                                    />
                                </FormField>
                            </div>
                        </Section>

                        {/* Organization Needs */}
                        <Section
                            title="Organization Needs"
                            number="03 / FOOD PREFERENCES"
                        >
                            <div className="space-y-4">

                                <FormField label="Required Food Categories">
                                    <ChoiceGroup
                                        options={foodCategories}
                                        selected={profile.categories}
                                        onToggle={(value) =>
                                            toggleChoice("categories", value)
                                        }
                                    />
                                </FormField>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                    <FormField
                                        label="Preferred Food Types"
                                        className="sm:col-span-2"
                                    >
                                        <TextInput
                                            value={profile.preferredFood}
                                            onChange={(e) =>
                                                update("preferredFood", e.target.value)
                                            }
                                        />
                                    </FormField>

                                    <FormField label="Required Quantity">
                                        <div className="flex gap-2">
                                            <TextInput
                                                value={profile.quantity}
                                                onChange={(e) =>
                                                    update("quantity", e.target.value)
                                                }
                                                type="number"
                                                placeholder="150"
                                            />

                                            <select
                                                value={profile.unit}
                                                onChange={(e) =>
                                                    update("unit", e.target.value)
                                                }
                                                className="w-24 rounded-lg border border-[#E3EAE5] bg-white px-2 text-sm outline-none focus:border-[#21865B]"
                                            >
                                                {[
                                                    "kg",
                                                    "servings",
                                                    "boxes",
                                                    "crates",
                                                ].map((item) => (
                                                    <option key={item} value={item}>
                                                        {item}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </FormField>
                                </div>

                                <FormField label="Dietary Requirements">
                                    <ChoiceGroup
                                        options={dietaryOptions}
                                        selected={profile.dietary}
                                        onToggle={(value) =>
                                            toggleChoice("dietary", value)
                                        }
                                    />
                                </FormField>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <FormField label="Special Food Requirements">
                                        <TextArea
                                            value={profile.specialRequirements}
                                            onChange={(e) =>
                                                update(
                                                    "specialRequirements",
                                                    e.target.value
                                                )
                                            }
                                            rows={2}
                                        />
                                    </FormField>

                                    <FormField label="Additional Notes">
                                        <TextArea
                                            value={profile.additionalNotes}
                                            onChange={(e) =>
                                                update("additionalNotes", e.target.value)
                                            }
                                            rows={2}
                                        />
                                    </FormField>
                                </div>
                            </div>
                        </Section>

                        {/* Pickup Information */}
                        <Section
                            title="Pickup Information"
                            number="04 / LOGISTICS"
                        >
                            <div className="space-y-4">

                                <FormField label="Preferred Pickup Time">
                                    <select
                                        value={profile.pickupTime}
                                        onChange={(e) =>
                                            update("pickupTime", e.target.value)
                                        }
                                        className="w-full rounded-lg border border-[#E3EAE5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#21865B] sm:max-w-sm"
                                    >
                                        <option value="">
                                            Select pickup time
                                        </option>

                                        {[
                                            "09:00 AM – 12:00 PM",
                                            "02:00 PM – 05:30 PM",
                                            "06:00 PM – 08:30 PM",
                                        ].map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Available Pickup Days">
                                    <ChoiceGroup
                                        options={pickupDays}
                                        selected={profile.days}
                                        onToggle={(value) =>
                                            toggleChoice("days", value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Storage Facilities Available">
                                    <ChoiceGroup
                                        options={storageOptions}
                                        selected={profile.storage}
                                        onToggle={(value) =>
                                            toggleChoice("storage", value)
                                        }
                                    />
                                </FormField>

                                <FormField label="Pickup Instructions">
                                    <TextArea
                                        value={profile.pickupInstructions}
                                        onChange={(e) =>
                                            update("pickupInstructions", e.target.value)
                                        }
                                        rows={2}
                                    />
                                </FormField>
                            </div>
                        </Section>

                        {/* Save and Reset */}
                        <div className="flex flex-col-reverse items-start justify-between gap-3 rounded-xl border border-[#E8EEE9] bg-white p-4 shadow-sm sm:flex-row sm:items-center">

                            <p className={`text-sm ${saved ? "text-[#21865B]" : "text-[#718078]"
                                }`}>
                                {saved
                                    ? "Your organization profile has been saved."
                                    : "Update your details and save your changes."}
                            </p>

                            <div className="flex w-full gap-2 sm:w-auto">

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    disabled={isSaving}
                                    className="flex-1 rounded-lg border border-[#DCE5DE] px-4 py-2.5 text-sm font-semibold text-[#405047] hover:bg-[#F4F7F4] disabled:opacity-50 sm:flex-none"
                                >
                                    Reset
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="flex-1 rounded-lg bg-[#21865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176D49] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                                >
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
