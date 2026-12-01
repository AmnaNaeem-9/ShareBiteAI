
import { useEffect, useState } from "react";
import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

const initialProfile = {
    organizationName: "",
    organizationType: "",
    registrationNumber: "",
    organizationEmail: "",
    phone: "",
    website: "",
    address: "",
    city: "",
    province: "",
    contactName: "",
    contactRole: "",
    contactEmail: "",
    contactPhone: "",
    emergencyName: "",
    emergencyPhone: "",
    foodCategories: "",
    capacity: "",
    pickupHours: "",
    pickupDays: "",
    storage: "",
    pickupMethod: "",
};

// Convert backend data into the format used by this page
const mapOrganizationToProfile = (organization) => ({
    ...initialProfile,
    ...organization,

    organizationEmail: organization.organizationEmail || "",

    foodCategories: Array.isArray(organization.foodCategories)
        ? organization.foodCategories.join(", ")
        : "",

    address: organization.address || "",
});

// Convert frontend form data into backend format
const mapProfileToPayload = (data) => ({
    organizationName: data.organizationName.trim(),
    organizationType: data.organizationType,
    registrationNumber: data.registrationNumber,
    organizationEmail: data.organizationEmail,
    phone: data.phone,
    website: data.website,
    address: data.address,
    city: data.city,
    province: data.province,

    contactName: data.contactName,
    contactRole: data.contactRole,
    contactEmail: data.contactEmail,
    contactPhone: data.contactPhone,

    emergencyName: data.emergencyName,
    emergencyPhone: data.emergencyPhone,

    foodCategories: data.foodCategories
        .split(",")
        .map((category) => category.trim())
        .filter(Boolean),

    capacity: data.capacity,
    pickupHours: data.pickupHours,
    pickupDays: data.pickupDays,
    storage: data.storage,
    pickupMethod: data.pickupMethod,
});

function Field({ label, value }) {
    return (
        <div className="py-3 border-b border-[#F0F2EF] last:border-0">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-sm font-medium text-[#263A32] break-words">
                {value || "Not provided"}
            </p>
        </div>
    );
}

function SectionTitle({ icon, title, subtitle, onEdit }) {
    return (
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-[#EAF5EF]">
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-[#EAF5EF] text-[#21865B] flex items-center justify-center text-lg">
                    {icon}
                </div>

                <div className="min-w-0">
                    <h2 className="font-semibold text-[#263A32]">{title}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
                </div>
            </div>

            <button
                type="button"
                onClick={onEdit}
                className="shrink-0 text-sm font-semibold text-[#21865B] hover:text-[#176B47]"
            >
                Edit
            </button>
        </div>
    );
}

function InputField({
    label,
    name,
    type = "text",
    full = false,
    formData,
    handleChange,
}) {
    return (
        <div className={full ? "sm:col-span-2" : ""}>
            <label
                htmlFor={name}
                className="block text-sm font-medium text-[#263A32] mb-1.5"
            >
                {label}
            </label>

            <input
                id={name}
                type={type}
                name={name}
                value={formData[name] ?? ""}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-[#263A32] outline-none focus:border-[#21865B] focus:ring-2 focus:ring-[#EAF5EF]"
            />
        </div>
    );
}

function DonorProfile() {
    const [profile, setProfile] = useState(initialProfile);
    const [formData, setFormData] = useState(initialProfile);

    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const [hasProfile, setHasProfile] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Handle changes in form inputs
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    // Open edit modal with existing profile data
    const openEdit = () => {
        setFormData({ ...profile });
        setErrorMessage("");
        setShowSuccess(false);
        setIsEditing(true);
    };

    // Close edit modal
    const closeEdit = () => {
        if (isSaving) return;

        setFormData({ ...profile });
        setIsEditing(false);
        setErrorMessage("");
    };

    // Load organization profile
    useEffect(() => {
        let isMounted = true;

        const loadProfile = async () => {
            try {
                const response = await api("/organizations/my");

                if (!isMounted) return;

                if (response.organization) {
                    const mappedProfile = mapOrganizationToProfile(
                        response.organization
                    );

                    setProfile(mappedProfile);
                    setFormData(mappedProfile);
                    setHasProfile(true);
                } else {
                    setProfile(initialProfile);
                    setFormData(initialProfile);
                    setHasProfile(false);
                }
            } catch (error) {
                if (!isMounted) return;

                setErrorMessage(
                    error.message || "Unable to load organization profile."
                );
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

    // Retry loading the profile manually
    const fetchProfile = async () => {
        try {
            setIsLoading(true);
            setErrorMessage("");

            const response = await api("/organizations/my");

            if (response.organization) {
                const mappedProfile = mapOrganizationToProfile(
                    response.organization
                );

                setProfile(mappedProfile);
                setFormData(mappedProfile);
                setHasProfile(true);
            } else {
                setProfile(initialProfile);
                setFormData(initialProfile);
                setHasProfile(false);
            }
        } catch (error) {
            setErrorMessage(
                error.message || "Unable to load organization profile."
            );
        } finally {
            setIsLoading(false);
        }
    };

    // Create or update organization profile
    const handleSave = async (event) => {
        event.preventDefault();

        if (!formData.organizationName.trim()) {
            setErrorMessage("Organization name is required.");
            return;
        }

        try {
            setIsSaving(true);
            setErrorMessage("");
            setShowSuccess(false);

            const payload = mapProfileToPayload(formData);

            let response;

            if (hasProfile) {
                response = await api("/organizations/my", {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
            } else {
                response = await api("/organizations", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            const savedProfile = mapOrganizationToProfile(
                response.organization
            );

            setProfile(savedProfile);
            setFormData(savedProfile);
            setHasProfile(true);
            setIsEditing(false);
            setShowSuccess(true);

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        } catch (error) {
            setErrorMessage(
                error.message || "Unable to save organization profile."
            );
        } finally {
            setIsSaving(false);
        }
    };

    const inputProps = {
        formData,
        handleChange,
    };

    const initials = profile.contactName
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2);

    return (
        <div className="min-h-screen bg-[#FFF8EC]">
            <DonorSidebar activePage="profile" />
            <DonorHeader />

            <main className="ml-20 lg:ml-[280px] px-4 sm:px-6 lg:px-8 pt-24 pb-10">
                <div className="max-w-7xl mx-auto">

                    {/* Page heading */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#21865B] mb-2">
                                Donor Module / Profile
                            </p>

                            <h1 className="text-2xl sm:text-3xl font-bold text-[#263A32]">
                                Organization Profile
                            </h1>

                            <p className="text-sm text-gray-500 mt-1">
                                Manage your organization's details and donation preferences.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openEdit}
                            disabled={isLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#21865B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#176B47] transition disabled:opacity-50"
                        >
                            <span aria-hidden="true">✎</span>
                            {hasProfile ? "Edit Profile" : "Create Profile"}
                        </button>
                    </div>

                    {isLoading && (
                        <div className="mb-6 rounded-lg border border-[#EAF5EF] bg-white px-4 py-3 text-sm text-gray-600">
                            Loading organization profile...
                        </div>
                    )}

                    {errorMessage && (
                        <div
                            role="alert"
                            className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                        >
                            {errorMessage}

                            {!hasProfile && (
                                <button
                                    type="button"
                                    onClick={fetchProfile}
                                    className="ml-2 underline font-semibold"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    )}

                    {showSuccess && (
                        <div
                            role="status"
                            className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
                        >
                            Organization profile saved successfully.
                        </div>
                    )}

                    {!isLoading && (
                        <>
                            {/* Organization overview */}
                            <section className="bg-white border border-[#EAF5EF] rounded-2xl p-5 sm:p-6 shadow-sm mb-6">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="w-20 h-20 rounded-2xl bg-[#EAF5EF] text-[#21865B] flex items-center justify-center text-3xl font-bold shrink-0">
                                        {profile.organizationName
                                            ? profile.organizationName.charAt(0).toUpperCase()
                                            : "?"}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-xl font-bold text-[#263A32]">
                                                {profile.organizationName || "Your Organization"}
                                            </h2>

                                            <span className="rounded-full bg-[#EAF5EF] px-3 py-1 text-xs font-semibold text-[#21865B]">
                                                Donor
                                            </span>
                                        </div>

                                        <p className="text-sm text-[#21865B] font-medium mt-1">
                                            {profile.organizationType || "Organization type not provided"}
                                        </p>

                                        <p className="text-sm text-gray-500 mt-2">
                                            {profile.address || "Address not provided"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                                {/* Organization information */}
                                <section className="bg-white border border-[#EAF5EF] rounded-2xl p-5 sm:p-6 shadow-sm">
                                    <SectionTitle
                                        icon="🏢"
                                        title="Organization Information"
                                        subtitle="Your organization's registered details"
                                        onEdit={openEdit}
                                    />

                                    <Field label="Organization Name" value={profile.organizationName} />
                                    <Field label="Organization Type" value={profile.organizationType} />
                                    <Field label="Registration Number" value={profile.registrationNumber} />
                                    <Field label="Email Address" value={profile.organizationEmail} />
                                    <Field label="Phone Number" value={profile.phone} />
                                    <Field label="Website" value={profile.website} />
                                    <Field label="Complete Address" value={profile.address} />
                                    <Field label="City" value={profile.city} />
                                    <Field label="Province" value={profile.province} />
                                </section>

                                {/* Contact information */}
                                <section className="bg-white border border-[#EAF5EF] rounded-2xl p-5 sm:p-6 shadow-sm">
                                    <SectionTitle
                                        icon="👤"
                                        title="Contact Person"
                                        subtitle="Person responsible for donation coordination"
                                        onEdit={openEdit}
                                    />

                                    <div className="rounded-xl bg-[#F4F8F5] p-4 mb-4">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 shrink-0 rounded-full bg-[#21865B] text-white flex items-center justify-center font-bold">
                                                {initials || "?"}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-[#263A32]">
                                                    {profile.contactName || "Contact person not provided"}
                                                </h3>

                                                <p className="text-xs text-[#21865B]">
                                                    {profile.contactRole || "Role not provided"}
                                                </p>
                                            </div>

                                            <span className="ml-auto text-xs bg-[#EAF5EF] text-[#21865B] px-2 py-1 rounded-full font-semibold">
                                                Primary
                                            </span>
                                        </div>

                                        <Field label="Email Address" value={profile.contactEmail} />
                                        <Field label="Phone Number" value={profile.contactPhone} />
                                    </div>

                                    <div className="rounded-xl border border-[#EAF5EF] p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="font-semibold text-sm text-[#263A32]">
                                                Emergency Contact
                                            </h3>

                                            <span className="text-xs text-gray-500">
                                                Secondary
                                            </span>
                                        </div>

                                        <Field label="Name" value={profile.emergencyName} />
                                        <Field label="Phone Number" value={profile.emergencyPhone} />
                                    </div>
                                </section>

                                {/* Donation information */}
                                <section className="bg-white border border-[#EAF5EF] rounded-2xl p-5 sm:p-6 shadow-sm xl:col-span-2">
                                    <SectionTitle
                                        icon="🥗"
                                        title="Donation Information"
                                        subtitle="Food categories and your usual donation availability"
                                        onEdit={openEdit}
                                    />

                                    <div className="mb-5">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
                                            Food Categories Donated
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {profile.foodCategories
                                                .split(",")
                                                .map((category) => category.trim())
                                                .filter(Boolean)
                                                .map((category) => (
                                                    <span
                                                        key={category}
                                                        className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-sm font-medium text-[#21865B]"
                                                    >
                                                        {category}
                                                    </span>
                                                ))}

                                            {!profile.foodCategories && (
                                                <span className="text-sm text-gray-500">
                                                    No food categories provided.
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div className="rounded-xl bg-[#F4F8F5] p-4">
                                            <p className="text-xs text-gray-500 mb-2">
                                                Typical Donation Capacity
                                            </p>

                                            <p className="font-bold text-lg text-[#263A32]">
                                                {profile.capacity || "Not provided"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-[#F4F8F5] p-4">
                                            <p className="text-xs text-gray-500 mb-2">
                                                Preferred Pickup Hours
                                            </p>

                                            <p className="font-bold text-lg text-[#263A32]">
                                                {profile.pickupHours || "Not provided"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-[#F4F8F5] p-4">
                                            <p className="text-xs text-gray-500 mb-2">
                                                Available Pickup Days
                                            </p>

                                            <p className="font-bold text-lg text-[#263A32]">
                                                {profile.pickupDays || "Not provided"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-[#F4F8F5] p-4">
                                            <p className="text-xs text-gray-500 mb-2">
                                                Storage Facilities
                                            </p>

                                            <p className="font-semibold text-sm text-[#263A32]">
                                                {profile.storage || "Not provided"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 rounded-xl border border-[#EAF5EF] p-4">
                                        <p className="text-sm font-semibold text-[#263A32] mb-1">
                                            Pickup / Delivery Availability
                                        </p>

                                        <p className="text-sm text-gray-600">
                                            {profile.pickupMethod || "Not provided"}
                                        </p>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* Edit profile modal */}
            {isEditing && (
                <div
                    className="fixed inset-0 z-[100] bg-[#263A32]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isSaving
                        ) {
                            closeEdit();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-profile-title"
                        className="bg-white w-full max-w-3xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-5 border-b border-[#EAF5EF] bg-[#F8FBF8]">
                            <div>
                                <h2
                                    id="edit-profile-title"
                                    className="text-lg font-bold text-[#263A32]"
                                >
                                    {hasProfile
                                        ? "Edit Organization Profile"
                                        : "Create Organization Profile"}
                                </h2>

                                <p className="text-xs text-gray-500 mt-1">
                                    Update your organization and donation details.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeEdit}
                                disabled={isSaving}
                                className="w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 text-xl disabled:opacity-50"
                                aria-label="Close edit profile"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleSave}
                            className="overflow-y-auto p-5 sm:p-6 space-y-7"
                        >
                            <div>
                                <h3 className="font-semibold text-[#21865B] mb-4">
                                    Organization Details
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <InputField label="Organization Name" name="organizationName" {...inputProps} />
                                    <InputField label="Organization Type" name="organizationType" {...inputProps} />
                                    <InputField label="Registration Number" name="registrationNumber" {...inputProps} />
                                    <InputField label="Website" name="website" type="url" {...inputProps} />
                                    <InputField label="Organization Email" name="organizationEmail" type="email" {...inputProps} />
                                    <InputField label="Organization Phone" name="phone" type="tel" {...inputProps} />
                                    <InputField label="City" name="city" {...inputProps} />
                                    <InputField label="Province" name="province" {...inputProps} />
                                    <InputField label="Complete Written Address" name="address" full {...inputProps} />
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-[#21865B] mb-4">
                                    Contact Person
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <InputField label="Contact Name" name="contactName" {...inputProps} />
                                    <InputField label="Designation / Role" name="contactRole" {...inputProps} />
                                    <InputField label="Contact Email" name="contactEmail" type="email" {...inputProps} />
                                    <InputField label="Contact Phone" name="contactPhone" type="tel" {...inputProps} />
                                    <InputField label="Emergency Contact Name" name="emergencyName" {...inputProps} />
                                    <InputField label="Emergency Contact Phone" name="emergencyPhone" type="tel" {...inputProps} />
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-[#21865B] mb-4">
                                    Donation Preferences
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <InputField
                                        label="Food Categories (comma separated)"
                                        name="foodCategories"
                                        full
                                        {...inputProps}
                                    />

                                    <InputField label="Typical Donation Capacity" name="capacity" {...inputProps} />
                                    <InputField label="Preferred Pickup Hours" name="pickupHours" {...inputProps} />
                                    <InputField label="Available Pickup Days" name="pickupDays" {...inputProps} />
                                    <InputField label="Storage Facilities" name="storage" {...inputProps} />

                                    <InputField
                                        label="Pickup / Delivery Availability"
                                        name="pickupMethod"
                                        full
                                        {...inputProps}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-[#EAF5EF]">
                                <button
                                    type="button"
                                    onClick={closeEdit}
                                    disabled={isSaving}
                                    className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-5 py-2.5 rounded-lg bg-[#21865B] text-white text-sm font-semibold hover:bg-[#176B47] disabled:opacity-60"
                                >
                                    {isSaving
                                        ? "Saving..."
                                        : hasProfile
                                            ? "Save Changes"
                                            : "Create Profile"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DonorProfile;
