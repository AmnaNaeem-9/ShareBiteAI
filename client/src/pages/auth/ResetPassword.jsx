
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../../services/api";

export default function ResetPage() {
    const navigate = useNavigate();
    const { token: routeToken } = useParams();
    const [searchParams] = useSearchParams();

    const token = routeToken || searchParams.get("token");

    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    // Password requirements
    const requirements = {
        length: formData.password.length >= 8,
        uppercase: /[A-Z]/.test(formData.password),
        lowercase: /[a-z]/.test(formData.password),
        number: /[0-9]/.test(formData.password),
        special: /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\~`;' ]/.test(formData.password),
    };

    const strength = Object.values(requirements).filter(Boolean).length;

    const strengthLabels = [
        "Very Weak",
        "Weak",
        "Fair",
        "Good",
        "Strong",
    ];

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!token) {
            setError("Your password reset link is invalid or missing. Please request a new reset link.");
            return;
        }

        if (strength !== 5) {
            setError("Please fulfill all password requirements.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Your passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await api("/auth/reset-password", {
                method: "POST",
                body: JSON.stringify({
                    token,
                    password: formData.password,
                }),
            });

            setSuccess(true);

            setFormData({
                password: "",
                confirmPassword: "",
            });

        } catch (error) {
            setError(
                error.message || "Unable to reset your password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const requirementItems = [
        {
            label: "At least 8 characters",
            valid: requirements.length,
        },
        {
            label: "Uppercase letter",
            valid: requirements.uppercase,
        },
        {
            label: "Lowercase letter",
            valid: requirements.lowercase,
        },
        {
            label: "At least one number",
            valid: requirements.number,
        },
        {
            label: "One special symbol (!@#$)",
            valid: requirements.special,
        },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">

            {/* ================= HEADER ================= */}

            <header className="w-full bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(38,58,50,0.04)] sticky top-0 z-50">
                <div className="min-h-16 w-full px-4 md:px-8 lg:px-12 flex items-center justify-between gap-4">

                    <Link
                        to="/"
                        className="flex items-center gap-2 rounded-lg"
                    >
                        <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-white">
                            <span className="material-symbols-outlined text-[20px]">
                                eco
                            </span>
                        </div>

                        <div className="flex flex-col">
                            <span className="font-title-md text-title-md text-on-surface leading-tight">
                                ShareBite AI
                            </span>

                            <span className="font-label-sm text-label-sm text-primary hidden sm:inline-block">
                                Because Every Bite Matters
                            </span>
                        </div>
                    </Link>

                    <nav className="flex items-center gap-3 sm:gap-5">

                        <Link
                            to="/login"
                            className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-sm"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                arrow_back
                            </span>

                            <span>Back to Login</span>
                        </Link>

                        <span className="w-1 h-1 rounded-full bg-outline-variant hidden sm:block"></span>

                        <Link
                            to="/support"
                            className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-sm"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                help_outline
                            </span>

                            <span>Support</span>
                        </Link>

                    </nav>
                </div>
            </header>

            {/* ================= MAIN CONTENT ================= */}

            <main className="flex-1 w-full flex items-center justify-center px-4 md:px-8 py-6 bg-background">

                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">

                    {/* ================= LEFT: SECURITY PANEL ================= */}

                    <section className="lg:col-span-5 flex flex-col justify-between bg-surface-container-low rounded-xl p-5 md:p-6 relative overflow-hidden min-h-[420px]">

                        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-primary-fixed/30 blur-3xl pointer-events-none"></div>

                        <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none"></div>

                        <div className="relative z-10">

                            {/* Security badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-primary/10 text-primary mb-5">

                                <span className="material-symbols-outlined text-[18px]">
                                    verified_user
                                </span>

                                <span className="font-label-sm text-label-sm uppercase tracking-wider">
                                    Secure Account Recovery
                                </span>

                            </div>

                            {/* Heading */}
                            <div className="mb-5">

                                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                                    Protect Your Account.
                                </h1>

                                <p className="font-body-md text-body-md text-on-surface-variant mt-2 leading-relaxed">
                                    Create a strong new password to keep your ShareBite AI account and community information safe.
                                </p>

                            </div>

                            {/* Community image */}
                            <div className="relative rounded-lg overflow-hidden bg-white shadow-sm">

                                <img
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBt1kqAaJHAT6E2RD-gxvFQAPtX3wWl5IVAEn6Y6xZr8ALxMi7GxvmJu-HBOdhzgSLTFEacRsrQ7ox1RP9LCScQxuZKGzwSbOJ8Wq0GeN_AZsF-lWVjNfiyO8XZHYnCeVBlc8A8v7qOs_an91GsOt-mhuSaBY1yXjVLLQceiZUMXwyOGYpL-5W7mCGSGmwX07ybvU1khJiqLgaEjO08-v7EYQSjtRu__5mQxDGqWEA"
                                    alt="Community volunteers helping distribute rescued food"
                                    className="w-full h-48 md:h-56 object-cover"
                                />

                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3">

                                    <div className="flex items-center gap-2 text-white">

                                        <span className="material-symbols-outlined text-secondary-container">
                                            volunteer_activism
                                        </span>

                                        <span className="font-label-sm text-label-sm">
                                            Together Against Food Waste
                                        </span>

                                    </div>

                                </div>
                            </div>

                            {/* Security benefits */}
                            <div className="flex flex-col gap-3 mt-5">

                                {[
                                    "Your account credentials stay protected",
                                    "Secure password recovery process",
                                    "Protect your donation and organization data",
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2"
                                    >

                                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">

                                            <span className="material-symbols-outlined text-[17px]">
                                                {index === 0
                                                    ? "lock"
                                                    : index === 1
                                                        ? "verified_user"
                                                        : "shield"}
                                            </span>

                                        </div>

                                        <span className="font-body-md text-body-md text-on-surface">
                                            {item}
                                        </span>

                                    </div>
                                ))}

                            </div>

                        </div>

                        {/* Security status */}
                        <div className="relative z-10 mt-5 pt-3 border-t border-outline-variant/40 flex items-center justify-between">

                            <div className="flex items-center gap-2 text-on-surface-variant">

                                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>

                                <span className="font-label-sm text-label-sm">
                                    Secure Recovery Active
                                </span>

                            </div>

                            <span className="material-symbols-outlined text-primary text-[20px]">
                                verified
                            </span>

                        </div>

                    </section>

                    {/* ================= RIGHT: RESET PASSWORD FORM ================= */}

                    <section className="lg:col-span-7 flex flex-col justify-between bg-white rounded-xl p-5 md:p-6">

                        <div>

                            {/* Form branding */}
                            <div className="flex items-center justify-between gap-3 mb-5">

                                <div className="flex items-center gap-2">

                                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">

                                        <span className="material-symbols-outlined text-[21px]">
                                            key
                                        </span>

                                    </div>

                                    <span className="font-label-md text-label-md text-on-surface-variant">
                                        Because Every Bite Matters
                                    </span>

                                </div>

                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low text-primary">

                                    <span className="w-2 h-2 rounded-full bg-primary-container"></span>

                                    <span className="font-label-sm text-label-sm">
                                        Secure Session
                                    </span>

                                </div>

                            </div>

                            {/* Heading */}
                            <div className="mb-5">

                                <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                                    Create New Password
                                </h2>

                                <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                                    Choose a strong new password to secure your ShareBite AI account.
                                </p>

                            </div>

                            {/* Success message */}
                            {success ? (

                                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 text-center">

                                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">

                                        <span className="material-symbols-outlined text-primary text-[30px]">
                                            check_circle
                                        </span>

                                    </div>

                                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
                                        Password Reset Successful!
                                    </h3>

                                    <p className="font-body-md text-body-md text-on-surface-variant mb-5">
                                        Your password has been updated. You can now sign in using your new password.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => navigate("/login")}
                                        className="w-full py-3 px-4 bg-primary-container hover:bg-primary text-white font-label-lg text-label-lg rounded-xl transition-colors"
                                    >
                                        Go to Login
                                    </button>

                                </div>

                            ) : (

                                <>

                                    {/* Verified session notice */}
                                    <div className="mb-5 p-3 bg-surface-container-low rounded-lg flex items-start gap-3">

                                        <span className="material-symbols-outlined text-primary text-[21px] mt-0.5">
                                            info
                                        </span>

                                        <div>

                                            <p className="font-label-md text-label-md text-on-surface">
                                                Password Recovery
                                            </p>

                                            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                                                Enter your new password below. Make sure it is strong and easy for you to remember.
                                            </p>

                                        </div>

                                    </div>

                                    {/* ================= FORM ================= */}

                                    <form
                                        onSubmit={handleSubmit}
                                        className="flex flex-col gap-4"
                                    >

                                        {/* New password */}
                                        <div className="flex flex-col gap-1.5">

                                            <label
                                                htmlFor="new-password"
                                                className="font-label-md text-label-md text-on-surface"
                                            >
                                                New Password
                                            </label>

                                            <div className="relative flex items-center">

                                                <span className="material-symbols-outlined absolute left-3 text-[19px] text-outline pointer-events-none">
                                                    lock
                                                </span>

                                                <input
                                                    id="new-password"
                                                    name="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    placeholder="Enter your new password"
                                                    autoComplete="new-password"
                                                    required
                                                    className="w-full bg-white rounded-lg py-2.5 pl-10 pr-11 text-on-surface font-body-md text-body-md placeholder:text-outline-variant border border-outline-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-fixed transition-all"
                                                />

                                                <button
                                                    type="button"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 text-outline hover:text-primary flex items-center justify-center"
                                                >

                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showPassword ? "visibility_off" : "visibility"}
                                                    </span>

                                                </button>

                                            </div>

                                        </div>

                                        {/* Password strength */}
                                        <div className="bg-surface-container-low rounded-lg p-3">

                                            <div className="flex items-center justify-between mb-2">

                                                <span className="font-label-md text-label-md text-on-surface-variant">
                                                    Password Strength
                                                </span>

                                                <span className={`font-label-md text-label-md ${strength >= 4 ? "text-primary" : "text-secondary"
                                                    }`}>
                                                    {formData.password
                                                        ? strengthLabels[strength]
                                                        : "Not entered"}
                                                </span>

                                            </div>

                                            <div className="grid grid-cols-5 gap-1.5 h-1.5 mb-3">

                                                {[1, 2, 3, 4, 5].map((bar) => (
                                                    <div
                                                        key={bar}
                                                        className={`rounded-full transition-colors ${strength >= bar && formData.password
                                                                ? "bg-primary-container"
                                                                : "bg-outline-variant/50"
                                                            }`}
                                                    />
                                                ))}

                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">

                                                {requirementItems.map((item) => (
                                                    <div
                                                        key={item.label}
                                                        className={`flex items-center gap-2 font-body-md text-body-md ${item.valid
                                                                ? "text-primary"
                                                                : "text-on-surface-variant"
                                                            }`}
                                                    >

                                                        <span className="material-symbols-outlined text-[17px]">
                                                            {item.valid
                                                                ? "check_circle"
                                                                : "radio_button_unchecked"}
                                                        </span>

                                                        <span>{item.label}</span>

                                                    </div>
                                                ))}

                                            </div>

                                        </div>

                                        {/* Confirm password */}
                                        <div className="flex flex-col gap-1.5">

                                            <label
                                                htmlFor="confirm-password"
                                                className="font-label-md text-label-md text-on-surface"
                                            >
                                                Confirm New Password
                                            </label>

                                            <div className="relative flex items-center">

                                                <span className="material-symbols-outlined absolute left-3 text-[19px] text-outline pointer-events-none">
                                                    lock_reset
                                                </span>

                                                <input
                                                    id="confirm-password"
                                                    name="confirmPassword"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    placeholder="Re-enter your new password"
                                                    autoComplete="new-password"
                                                    required
                                                    className="w-full bg-white rounded-lg py-2.5 pl-10 pr-11 text-on-surface font-body-md text-body-md placeholder:text-outline-variant border border-outline-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-fixed transition-all"
                                                />

                                                <button
                                                    type="button"
                                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                                    onClick={() =>
                                                        setShowConfirmPassword(!showConfirmPassword)
                                                    }
                                                    className="absolute right-3 text-outline hover:text-primary flex items-center justify-center"
                                                >

                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showConfirmPassword
                                                            ? "visibility_off"
                                                            : "visibility"}
                                                    </span>

                                                </button>

                                            </div>

                                            {formData.confirmPassword && (
                                                <p className={`font-body-md text-body-md ${formData.password === formData.confirmPassword
                                                        ? "text-primary"
                                                        : "text-red-600"
                                                    }`}>
                                                    {formData.password === formData.confirmPassword
                                                        ? "Passwords match."
                                                        : "Passwords do not match."}
                                                </p>
                                            )}

                                        </div>

                                        {/* Error message */}
                                        {error && (
                                            <div
                                                role="alert"
                                                className="flex items-start gap-2 p-3 rounded-lg bg-red-50 text-red-600 font-body-md text-body-md"
                                            >

                                                <span className="material-symbols-outlined text-[18px]">
                                                    error
                                                </span>

                                                <span>{error}</span>

                                            </div>
                                        )}

                                        {/* Reset button */}
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="w-full mt-1 py-3 px-4 bg-primary-container hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white font-label-lg text-label-lg rounded-xl flex items-center justify-center gap-2 transition-colors"
                                        >

                                            <span>
                                                {loading ? "Resetting Password..." : "Reset Password"}
                                            </span>

                                            <span className="material-symbols-outlined text-[18px]">
                                                {loading ? "hourglass_empty" : "arrow_forward"}
                                            </span>

                                        </button>

                                    </form>

                                </>

                            )}

                            {/* Navigation links */}
                            {!success && (
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-5 pt-3">

                                    <Link
                                        to="/login"
                                        className="inline-flex items-center gap-1 text-primary font-label-md text-label-md hover:underline"
                                    >

                                        <span className="material-symbols-outlined text-[17px]">
                                            arrow_back
                                        </span>

                                        Back to Login

                                    </Link>

                                    <Link
                                        to="/support"
                                        className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
                                    >
                                        Need help? Contact Support
                                    </Link>

                                </div>
                            )}

                        </div>

                        {/* Security information */}
                        <div className="mt-5 bg-surface-container-low rounded-lg p-3 flex flex-wrap items-center justify-center gap-3 text-center">

                            <div className="flex items-center gap-1.5 text-on-surface-variant">

                                <span className="material-symbols-outlined text-[16px] text-primary">
                                    lock
                                </span>

                                <span className="font-label-sm text-label-sm">
                                    Secure Recovery
                                </span>

                            </div>

                            <span className="hidden sm:block w-1 h-1 rounded-full bg-outline-variant"></span>

                            <div className="flex items-center gap-1.5 text-on-surface-variant">

                                <span className="material-symbols-outlined text-[16px] text-primary">
                                    verified_user
                                </span>

                                <span className="font-label-sm text-label-sm">
                                    Protected Account
                                </span>

                            </div>

                        </div>

                    </section>

                </div>
            </main>

            {/* ================= FOOTER ================= */}

            <footer className="w-full bg-white/60 backdrop-blur-md py-3">

                <div className="w-full px-4 md:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">

                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                        © 2024 ShareBite AI Technologies Inc. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4 font-label-sm text-label-sm text-on-surface-variant">

                        <Link
                            to="/privacy-policy"
                            className="hover:text-primary transition-colors"
                        >
                            Privacy Policy
                        </Link>

                        <span className="w-1 h-1 rounded-full bg-outline-variant"></span>

                        <Link
                            to="/terms-of-service"
                            className="hover:text-primary transition-colors"
                        >
                            Terms of Service
                        </Link>

                        <span className="w-1 h-1 rounded-full bg-outline-variant"></span>

                        <span className="inline-flex items-center gap-1 text-primary">

                            <span className="material-symbols-outlined text-[14px]">
                                verified_user
                            </span>

                            <span>Secure Verification</span>

                        </span>

                    </div>
                </div>
            </footer>

        </div>
    );
}
