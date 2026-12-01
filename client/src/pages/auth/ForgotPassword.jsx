
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Please enter your registered email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await api("/auth/forgot-password", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim(),
                }),
            });

            setMessage(
                response.message ||
                "If an account exists with this email, a password reset link has been sent."
            );
        } catch (err) {
            setError(
                err.message || "Unable to send the reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">

            {/* ================= HEADER ================= */}

            <header className="w-full bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(38,58,50,0.04)] sticky top-0 z-50">
                <div className="min-h-16 w-full px-4 md:px-8 lg:px-12 flex items-center justify-between gap-4">

                    {/* Brand */}
                    <Link
                        to="/"
                        className="flex items-center gap-space-sm rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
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

                    {/* Navigation */}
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

                        <a
                            href="mailto:support@sharebiteai.com"
                            className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-sm"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                help_outline
                            </span>
                            <span>Support</span>
                        </a>

                    </nav>
                </div>
            </header>

            {/* ================= MAIN CONTENT ================= */}

            <main className="flex-1 w-full flex items-center justify-center px-4 md:px-8 py-4 bg-background">

                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">

                    {/* ================= LEFT: RECOVERY FORM ================= */}

                    <section className="lg:col-span-6 flex flex-col justify-between bg-white rounded-xl p-5 md:p-6">

                        <div>

                            {/* Branding */}
                            <div className="flex items-center gap-3 mb-5">

                                <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center text-white">
                                    <span className="material-symbols-outlined text-[24px]">
                                        volunteer_activism
                                    </span>
                                </div>

                                <div className="flex flex-col">
                                    <span className="font-headline-sm text-headline-sm text-on-surface">
                                        ShareBite AI
                                    </span>

                                    <span className="font-label-sm text-label-sm text-primary">
                                        Because Every Bite Matters
                                    </span>
                                </div>

                            </div>

                            {/* Heading */}
                            <div className="mb-5 text-center">

                                <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined text-[30px]">
                                        lock_reset
                                    </span>
                                </div>

                                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                                    Forgot Your Password?
                                </h1>

                                <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                                    No worries! Enter your registered email address and we'll
                                    send you a secure link to reset your password.
                                </p>

                            </div>

                            {/* Recovery Form */}
                            <form
                                onSubmit={handleSubmit}
                                className="flex flex-col gap-4"
                            >

                                {/* Email */}
                                <div className="flex flex-col gap-1.5">

                                    <label
                                        htmlFor="recovery-email"
                                        className="font-label-md text-label-md text-on-surface"
                                    >
                                        Email Address
                                    </label>

                                    <div className="relative flex items-center">

                                        <span className="material-symbols-outlined absolute left-3 text-[18px] text-outline pointer-events-none">
                                            mail
                                        </span>

                                        <input
                                            id="recovery-email"
                                            name="email"
                                            type="email"
                                            value={email}
                                            onChange={(event) => setEmail(event.target.value)}
                                            placeholder="name@organization.org"
                                            autoComplete="email"
                                            required
                                            className="w-full bg-white rounded-lg py-2.5 pl-10 pr-3 text-on-surface font-body-md text-body-md placeholder:text-outline-variant border border-outline-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-fixed transition-all"
                                        />

                                    </div>
                                </div>

                                {/* Security Information */}
                                <div className="bg-surface-container-low rounded-lg p-3 flex items-start gap-3">

                                    <div className="w-9 h-9 rounded-lg bg-primary-fixed flex items-center justify-center text-primary shrink-0">
                                        <span className="material-symbols-outlined text-[20px]">
                                            verified_user
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="font-label-lg text-label-lg text-on-surface">
                                            Secure Password Recovery
                                        </h3>

                                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                                            We'll send a password reset link to your registered
                                            email. For your protection, the link expires after
                                            15 minutes and can only be used once.
                                        </p>
                                    </div>

                                </div>

                                {/* Success Message */}
                                {message && (
                                    <div
                                        role="status"
                                        className="flex items-start gap-2 p-3 rounded-lg bg-primary-fixed text-on-primary-fixed text-[12px]"
                                    >
                                        <span className="material-symbols-outlined text-[18px] shrink-0">
                                            mark_email_read
                                        </span>

                                        <span>{message}</span>
                                    </div>
                                )}

                                {/* Error Message */}
                                {error && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-2 p-3 rounded-lg bg-red-50 text-red-600 text-[12px]"
                                    >
                                        <span className="material-symbols-outlined text-[18px] shrink-0">
                                            error
                                        </span>

                                        <span>{error}</span>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full mt-1 py-3 px-4 bg-primary-container hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white font-label-lg text-label-lg rounded-xl flex items-center justify-center gap-2 transition-colors"
                                >

                                    <span>
                                        {loading ? "Sending Reset Link..." : "Send Reset Link"}
                                    </span>

                                    <span className="material-symbols-outlined text-[18px]">
                                        {loading ? "hourglass_empty" : "arrow_forward"}
                                    </span>

                                </button>

                            </form>

                            {/* Back to Login */}
                            <div className="mt-4 text-center">

                                <p className="font-body-md text-body-md text-on-surface-variant">

                                    Remember your password?

                                    <Link
                                        to="/login"
                                        className="text-primary-container font-label-lg text-label-lg hover:underline ml-1"
                                    >
                                        Sign In
                                    </Link>

                                </p>

                            </div>

                        </div>

                        {/* Security Information */}
                        <div className="mt-5 bg-surface-container-low rounded-lg p-3 flex items-center justify-center gap-2 text-center">

                            <span className="material-symbols-outlined text-[16px] text-primary">
                                verified_user
                            </span>

                            <span className="font-label-sm text-label-sm text-on-surface-variant">
                                Secure Verification • Your account is protected
                            </span>

                        </div>

                    </section>

                    {/* ================= RIGHT: COMMUNITY PANEL ================= */}

                    <section className="lg:col-span-6 flex flex-col justify-between bg-surface-container-high rounded-xl overflow-hidden p-5 md:p-6 relative min-h-[420px]">

                        {/* Top Badges */}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4">

                            <div className="flex items-center gap-1.5 bg-white/90 px-3 py-2 rounded-full shadow-sm">

                                <span className="material-symbols-outlined text-primary text-[18px]">
                                    bolt
                                </span>

                                <span className="font-label-sm text-label-sm text-on-surface font-semibold">
                                    12 min avg match time
                                </span>

                            </div>

                            <div className="flex items-center gap-1.5 bg-secondary-container/90 px-3 py-2 rounded-full shadow-sm text-on-secondary-container">

                                <span className="material-symbols-outlined text-[18px]">
                                    cached
                                </span>

                                <span className="font-label-sm text-label-sm font-semibold">
                                    Zero-Waste Velocity
                                </span>

                            </div>

                        </div>

                        {/* Community Image */}
                        <div className="relative z-0 my-auto rounded-lg overflow-hidden bg-surface-container">

                            <img
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVOgFOWVV-niLjOvCimOz_5j0s1htSyzmZu0dulMJu0oxxJTDvayncUTl_9k6utjjQ35KlNFiRqlUJprwEGB7laxNcwv2DHCbq08gXfFK9AiFK2Eh-AiuxZ6osDYDhJn9am_R8R6fMb-kpk7-1mJifATviYGk0UC2p_pDGX_5AqsJpLTKf8Dzho89KDGmmzlFx8W9dsKn2S3DEjqk2eN_e79yKNrWlS5ei0T05qOo"
                                alt="Community volunteers sharing food"
                                className="w-full h-auto max-h-[340px] object-cover"
                            />

                        </div>

                        {/* Community Message */}
                        <div className="relative z-10 mt-4 bg-white/95 rounded-xl p-4 shadow-sm flex items-start gap-3">

                            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0 mt-0.5">

                                <span className="material-symbols-outlined text-[18px]">
                                    auto_awesome
                                </span>

                            </div>

                            <div className="flex flex-col">

                                <p className="font-body-md text-body-md text-on-surface leading-snug">
                                    Every rescued meal makes a difference. Reconnect with
                                    your ShareBite AI account and continue helping your
                                    community reduce food waste.
                                </p>

                                <div className="flex items-center gap-2 mt-2 text-on-surface-variant font-label-sm text-label-sm">

                                    <span className="inline-block w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>

                                    <span>Live Network Telemetry Active</span>

                                </div>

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

                        <a
                            href="/privacy-policy"
                            className="hover:text-primary transition-colors"
                        >
                            Privacy Policy
                        </a>

                        <span className="w-1 h-1 rounded-full bg-outline-variant"></span>

                        <a
                            href="/terms-of-service"
                            className="hover:text-primary transition-colors"
                        >
                            Terms of Service
                        </a>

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
