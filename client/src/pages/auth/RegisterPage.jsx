
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

// Reusable input field with an icon and label.
function FormField({
  label,
  id,
  icon,
  type = "text",
  placeholder,
  value,
  onChange,
  required = true,
  children,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="block text-[12px] font-semibold text-on-surface mb-1"
      >
        {label}
      </label>

      <div className="relative">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[17px]">
          {icon}
        </span>

        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="w-full min-w-0 pl-9 pr-3 py-2.5 rounded-lg bg-white text-on-surface text-[13px] border border-outline-variant/60 outline-none transition-all placeholder:text-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10"
        />

        {children}
      </div>
    </div>
  );
}

// Registration page for ShareBite AI.
export default function RegisterPage() {
  // Selected account type.
  const { register } = useAuth();
  const [role, setRole] = useState("donor");

  // Registration form values.
  const [formData, setFormData] = useState({
    fullName: "",
    organizationName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  // UI states.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  // Update a specific form field.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
    setSuccess(false);
  };

  // Calculate password strength for the visual indicator.
  const getPasswordStrength = (password) => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const strengthLabel = [
    "Enter a password",
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ][passwordStrength];

  // Handle registration.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please check them.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the Terms of Service to continue.");
      return;
    }

    try {
      await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: role,
        phone: formData.phone,
      });

      setSuccess(true);
    } catch (error) {
      setError(error.message || "Registration failed. Please try again.");
    }
  };

  // Get the user's current location and convert it into a readable address.
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError("Location services are not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Convert coordinates into a readable address using OpenStreetMap.
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );

          if (!response.ok) {
            throw new Error("Unable to find your address.");
          }

          const data = await response.json();

          if (!data.display_name) {
            throw new Error(
              "No readable address was found for your location."
            );
          }

          // Automatically fill the address input.
          setFormData((previousData) => ({
            ...previousData,
            address: data.display_name,
          }));

          setError("");
        } catch (error) {
          setError(
            error.message ||
            "Unable to convert your location into an address."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (locationError) => {
        setLocationLoading(false);

        if (locationError.code === locationError.PERMISSION_DENIED) {
          setError(
            "Location permission denied. Please allow location access."
          );
        } else if (
          locationError.code === locationError.POSITION_UNAVAILABLE
        ) {
          setError("Your current location is unavailable. Please try again.");
        } else if (locationError.code === locationError.TIMEOUT) {
          setError("Location request timed out. Please try again.");
        } else {
          setError(
            "Unable to access your location. Please enter it manually."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="min-h-screen w-full bg-background text-on-surface">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-50 w-full bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(38,58,50,0.04)]">
        <div className="max-w-[1600px] mx-auto h-16 px-4 md:px-8 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-white shadow-sm">
              <span className="material-symbols-outlined text-xl">
                eco
              </span>
            </div>

            <div className="flex flex-col">
              <span className="font-title-md text-on-surface leading-tight">
                ShareBite AI
              </span>

              <span className="text-[10px] font-semibold text-primary hidden sm:block">
                Because Every Bite Matters
              </span>
            </div>
          </Link>

          {/* Header navigation */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              className="flex items-center gap-1.5 px-2 py-2 rounded-lg text-[12px] font-medium text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]">
                arrow_back
              </span>
              <span>Back to Home</span>
            </Link>

            <span className="hidden sm:block w-1 h-1 rounded-full bg-outline-variant" />

            <a
              href="mailto:support@sharebite.ai"
              className="hidden sm:flex items-center gap-1.5 px-2 py-2 rounded-lg text-[12px] font-medium text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]">
                help_outline
              </span>
              Support
            </a>
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="w-full px-4 md:px-8 py-5 md:py-6">
        <div className="max-w-[1450px] mx-auto">
          {/* Page progress / breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[12px] font-bold">
                1
              </span>

              <span className="text-[14px] font-semibold text-on-surface">
                Account Onboarding
              </span>

              <span className="text-outline-variant">/</span>

              <span className="text-[12px] text-on-surface-variant">
                Create Your Account
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed/40 text-primary text-[11px] font-semibold">
              <span className="material-symbols-outlined text-[15px]">
                verified_user
              </span>
              Secure Account Setup
            </div>
          </div>

          {/* Main two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* LEFT COLUMN: REGISTRATION FORM */}
            <section className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-4 md:p-6 shadow-[0_4px_24px_-2px_rgba(38,58,50,0.08)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-primary text-[10px] font-semibold">
                  <span className="material-symbols-outlined text-[15px]">
                    volunteer_activism
                  </span>
                  Zero Food Waste Initiative
                </div>

                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary-fixed/30 text-primary text-[10px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]">
                    bolt
                  </span>
                  Easy Setup
                </div>
              </div>

              <div className="mb-4">
                <h1 className="font-headline-md text-2xl md:text-[26px] font-bold text-on-surface leading-tight">
                  Join the ShareBite AI Community
                </h1>

                <p className="text-[12px] text-on-surface-variant mt-1 leading-relaxed">
                  Choose your role and create an account to start connecting
                  surplus food with people who need it.
                </p>
              </div>

              {/* Social registration buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  disabled
                  title="Google registration will be available after authentication is connected."
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-surface-container-low text-on-surface text-[12px] font-semibold opacity-70 cursor-not-allowed"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66c-.98-.66-2.23-1.06-3.71-1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1c-4.3 0-8.01 2.47-9.82 6.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <button
                  type="button"
                  disabled
                  title="Single Sign-On will be available after authentication is connected."
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-surface-container-low text-on-surface text-[12px] font-semibold opacity-70 cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    key
                  </span>
                  Single Sign-On (SSO)
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center my-3">
                <div className="w-full h-px bg-surface-variant" />

                <span className="absolute bg-white px-3 text-[10px] uppercase tracking-wider text-outline">
                  Or register with email
                </span>
              </div>

              {/* ROLE SELECTION */}
              <div className="mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Food donor option */}
                  <button
                    type="button"
                    onClick={() => setRole("donor")}
                    aria-pressed={role === "donor"}
                    className={`text-left rounded-xl p-3 border transition-all duration-200 ${role === "donor"
                        ? "bg-surface-container-low border-primary/30 shadow-sm"
                        : "bg-white border-transparent hover:bg-surface-container-low"
                      }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-primary-container text-white flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">
                          storefront
                        </span>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full bg-primary text-white items-center justify-center ${role === "donor" ? "flex" : "hidden"
                          }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          check
                        </span>
                      </div>
                    </div>

                    <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-primary bg-primary-fixed/60 px-1.5 py-1 rounded mb-1">
                      Commercial & Kitchens
                    </span>

                    <h2 className="text-[14px] font-bold text-on-surface">
                      Food Donor
                    </h2>

                    <p className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                      Restaurants, bakeries, grocery stores and individuals
                      donating surplus food.
                    </p>
                  </button>

                  {/* Recipient option */}
                  <button
                    type="button"
                    onClick={() => setRole("recipient")}
                    aria-pressed={role === "recipient"}
                    className={`text-left rounded-xl p-3 border transition-all duration-200 ${role === "recipient"
                        ? "bg-surface-container-low border-primary/30 shadow-sm"
                        : "bg-white border-transparent hover:bg-surface-container-low"
                      }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">
                          night_shelter
                        </span>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full bg-primary text-white items-center justify-center ${role === "recipient" ? "flex" : "hidden"
                          }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          check
                        </span>
                      </div>
                    </div>

                    <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-secondary bg-secondary-fixed/50 px-1.5 py-1 rounded mb-1">
                      Shelters & Pantries
                    </span>

                    <h2 className="text-[14px] font-bold text-on-surface">
                      Recipient Partner
                    </h2>

                    <p className="text-[11px] text-on-surface-variant mt-1 leading-snug">
                      NGOs, food banks, shelters and community kitchens
                      receiving food donations.
                    </p>
                  </button>
                </div>
              </div>

              {/* REGISTRATION FORM */}
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Name and organization */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField
                    label="Full Name"
                    id="fullName"
                    icon="person"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                  />

                  <FormField
                    label="Organization / Brand Name"
                    id="organizationName"
                    icon="corporate_fare"
                    placeholder="Enter organization name"
                    value={formData.organizationName}
                    onChange={handleChange}
                  />
                </div>

                {/* Email and phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField
                    label="Email Address"
                    id="email"
                    icon="mail"
                    type="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={handleChange}
                  />

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-[12px] font-semibold text-on-surface mb-1"
                    >
                      Phone Number
                    </label>

                    <div className="flex min-w-0">
                      <span className="inline-flex items-center px-2.5 rounded-l-lg bg-surface-container text-[12px] font-medium text-on-surface border border-r-0 border-outline-variant/60">
                        +92
                      </span>

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="300 1234567"
                        required
                        className="w-full min-w-0 px-3 py-2.5 rounded-r-lg bg-white text-[13px] border border-outline-variant/60 outline-none placeholder:text-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10"
                      />
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="address"
                      className="text-[12px] font-semibold text-on-surface"
                    >
                      {role === "donor"
                        ? "Food Collection Address"
                        : "Organization Address"}
                    </label>

                    <button
                      type="button"
                      onClick={handleUseLocation}
                      disabled={locationLoading}
                      className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {locationLoading
                          ? "progress_activity"
                          : "my_location"}
                      </span>

                      {locationLoading
                        ? "Getting Location..."
                        : "Use Current Location"}
                    </button>
                  </div>

                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[17px]">
                      location_on
                    </span>

                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter street address, city"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white text-[13px] border border-outline-variant/60 outline-none placeholder:text-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>

                  <p className="text-[10px] text-on-surface-variant mt-1">
                    Your location helps us find suitable nearby food matches.
                    Address lookup powered by OpenStreetMap contributors.
                  </p>
                </div>

                {/* Password fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField
                    label="Create Password"
                    id="password"
                    icon="lock"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                  >
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                    >
                      <span className="material-symbols-outlined text-[17px]">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </FormField>

                  <FormField
                    label="Confirm Password"
                    id="confirmPassword"
                    icon="lock_reset"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                    >
                      <span className="material-symbols-outlined text-[17px]">
                        {showConfirmPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </FormField>
                </div>

                {/* Password strength indicator */}
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-on-surface-variant">
                      Password Strength
                    </span>

                    <span className="text-[11px] font-semibold text-primary">
                      {strengthLabel}
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden flex gap-1">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`flex-1 rounded-full transition-colors ${passwordStrength >= level
                            ? "bg-primary"
                            : "bg-outline-variant/40"
                          }`}
                      />
                    ))}
                  </div>

                  <p className="text-[10px] text-on-surface-variant mt-2">
                    Use at least 8 characters with uppercase, lowercase,
                    numbers and symbols.
                  </p>
                </div>

                {/* Terms and conditions */}
                <div className="flex items-start gap-2 pt-1">
                  <input
                    id="terms"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) =>
                      setAcceptedTerms(event.target.checked)
                    }
                    className="w-4 h-4 mt-0.5 accent-primary cursor-pointer shrink-0"
                  />

                  <label
                    htmlFor="terms"
                    className="text-[11px] text-on-surface-variant leading-relaxed cursor-pointer"
                  >
                    I agree to the{" "}
                    <a
                      href="#terms"
                      onClick={(event) => event.preventDefault()}
                      className="text-primary font-semibold hover:underline"
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#privacy"
                      onClick={(event) => event.preventDefault()}
                      className="text-primary font-semibold hover:underline"
                    >
                      Privacy Policy
                    </a>
                    .
                  </label>
                </div>

                {/* Error message */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-error-container/50 text-on-error-container text-[12px]"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      error
                    </span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Signup Success Message */}
                {success && (
                  <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-2xl text-green-600">
                        check_circle
                      </span>

                      <div>
                        <h3 className="text-sm font-bold text-green-800">
                          Account Created Successfully!
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-green-700">
                          Welcome to ShareBite AI! Your account has been
                          registered successfully. Please log in to continue.
                        </p>

                        <Link
                          to="/login"
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-container"
                        >
                          Go to Login

                          <span className="material-symbols-outlined text-base">
                            arrow_forward
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-primary text-white font-semibold text-[14px] flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(0,107,69,0.18)] hover:bg-primary-container hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150"
                >
                  Create ShareBite Account

                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </button>

                {/* Existing account link */}
                <div className="text-center pt-1">
                  <p className="text-[11px] text-on-surface-variant">
                    Already have an account?

                    <Link
                      to="/login"
                      className="ml-1 text-primary font-semibold hover:underline"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </form>

              {/* Security note */}
              <div className="mt-4 p-2.5 rounded-lg bg-surface-container-low/60 flex items-center justify-center gap-2 text-center">
                <span className="material-symbols-outlined text-primary text-[16px]">
                  verified_user
                </span>

                <span className="text-[10px] text-on-surface-variant">
                  Your account information is handled securely.
                </span>
              </div>
            </section>

            {/* RIGHT COLUMN: INFORMATION AND BENEFITS */}
            <aside className="lg:col-span-5 flex flex-col gap-4">
              {/* Community image and introduction */}
              <section className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_4px_20px_-2px_rgba(38,58,50,0.08)]">
                <div className="relative h-48 sm:h-56 overflow-hidden bg-surface-container">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBZ-XBCTuAmWF0-TMltmJbrVvcrXLWFx-6ejWFvln_Ud_6Gsm0K64MB6KGGSFLcZsUj6YI47fEXRSxv2b3NpbT87Oc-HF9s81BCXoOxDKBnYSgWwq8_hoQY64sZd9bwqYO6uaHRtX4-TJA2J449-yx6qCJs1SkJ_s4OqbDVbpOd0N8qWyYZkAd_FSWKjRBP0R1boyZo2Qa-5z-H6Xd10EbRWgmnGNofMIMXgaUbEts"
                    alt="Volunteers sharing food with their community"
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-on-surface/30 to-transparent" />

                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[10px] font-semibold text-primary shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Community Driven
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h2 className="text-[18px] font-bold text-on-surface">
                      Food Can Make a Difference
                    </h2>

                    <span className="text-[10px] font-semibold text-primary bg-primary-fixed/40 px-2 py-1 rounded-full">
                      ShareBite AI
                    </span>
                  </div>

                  <p className="text-[12px] text-on-surface-variant leading-relaxed">
                    Every donation can help someone. Join a community working
                    together to reduce food waste and make nutritious food more
                    accessible.
                  </p>
                </div>
              </section>

              {/* Platform benefits */}
              <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.08)]">
                <h2 className="text-[14px] font-bold text-on-surface flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-primary text-[19px]">
                    hub
                  </span>
                  Why Join ShareBite AI?
                </h2>

                <div className="space-y-2">
                  <div className="flex items-start gap-3 p-2.5 rounded-lg bg-surface-container-low/70">
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                      <span className="material-symbols-outlined text-[17px]">
                        bolt
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[12px] font-semibold text-on-surface">
                        Intelligent Food Matching
                      </h3>

                      <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                        Find suitable recipients based on food needs, quantity
                        and location.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-lg bg-surface-container-low/70">
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[17px]">
                        schedule
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[12px] font-semibold text-on-surface">
                        Faster Food Redistribution
                      </h3>

                      <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                        Help connect available food with organizations before
                        collection deadlines.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-lg bg-surface-container-low/70">
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                      <span className="material-symbols-outlined text-[17px]">
                        monitoring
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[12px] font-semibold text-on-surface">
                        Track Your Impact
                      </h3>

                      <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                        Keep track of donations, rescued food and community
                        contributions.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* What happens after registration */}
              <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 shadow-[0_4px_20px_-2px_rgba(38,58,50,0.08)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-[13px] font-bold text-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      checklist
                    </span>
                    What Happens Next?
                  </h2>

                  <span className="text-[10px] font-semibold text-primary bg-primary-fixed/40 px-2 py-1 rounded-full">
                    3 Simple Steps
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-surface-container-low/70">
                    <span className="w-6 h-6 mx-auto rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center mb-2">
                      1
                    </span>

                    <h3 className="text-[10px] font-bold text-on-surface">
                      Create Account
                    </h3>

                    <p className="text-[9px] text-on-surface-variant mt-1">
                      Enter your details
                    </p>
                  </div>

                  <div className="p-2 rounded-lg bg-surface-container-low/70">
                    <span className="w-6 h-6 mx-auto rounded-full bg-surface-container-high text-on-surface text-[10px] font-bold flex items-center justify-center mb-2">
                      2
                    </span>

                    <h3 className="text-[10px] font-bold text-on-surface">
                      Verification
                    </h3>

                    <p className="text-[9px] text-on-surface-variant mt-1">
                      Verify your account
                    </p>
                  </div>

                  <div className="p-2 rounded-lg bg-surface-container-low/70">
                    <span className="w-6 h-6 mx-auto rounded-full bg-surface-container-high text-on-surface text-[10px] font-bold flex items-center justify-center mb-2">
                      3
                    </span>

                    <h3 className="text-[10px] font-bold text-on-surface">
                      Get Started
                    </h3>

                    <p className="text-[9px] text-on-surface-variant mt-1">
                      Join food rescue
                    </p>
                  </div>
                </div>
              </section>

              {/* Community callout */}
              <section className="rounded-xl p-3 bg-gradient-to-r from-primary/10 via-secondary-container/10 to-transparent flex items-center gap-3">
                <div className="flex -space-x-2 shrink-0">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-background">
                    D
                  </div>

                  <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-background">
                    N
                  </div>

                  <div className="w-8 h-8 rounded-full bg-tertiary text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-background">
                    V
                  </div>
                </div>

                <p className="text-[11px] font-medium text-on-surface leading-relaxed">
                  Join donors, NGOs and volunteers working together to make
                  food rescue possible.
                </p>
              </section>

              {/* Security information */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2 text-[10px] text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[15px]">
                    lock
                  </span>
                  Secure Account Setup
                </span>

                <span>Because Every Bite Matters</span>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="w-full mt-4 bg-surface-container-lowest/70 py-4 px-4 md:px-8 shadow-[0_-1px_6px_rgba(38,58,50,0.03)]">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-[10px] text-on-surface-variant">
            © 2026 ShareBite AI. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-on-surface-variant">
            <a href="#privacy" className="hover:text-primary transition-colors">
              Privacy Policy
            </a>

            <span className="w-1 h-1 rounded-full bg-outline-variant" />

            <a href="#terms" className="hover:text-primary transition-colors">
              Terms of Service
            </a>

            <span className="w-1 h-1 rounded-full bg-outline-variant" />

            <span className="inline-flex items-center gap-1 text-primary">
              <span className="material-symbols-outlined text-[14px]">
                verified_user
              </span>
              Account Registration
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
