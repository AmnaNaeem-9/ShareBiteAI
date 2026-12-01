
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  // Handles changes in all form fields.
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handles login form submission.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await login(
        formData.email,
        formData.password
      );

      // Redirect according to the user's role.
      if (data.user.role === "donor") {
        navigate("/donor/dashboard");
      } else if (data.user.role === "recipient") {
        navigate("/recipient/dashboard");
      }
    } catch (error) {
      setError(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">

      {/* ================= HEADER ================= */}

      <header className="w-full bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(38,58,50,0.04)] sticky top-0 z-50">
        <div className="min-h-16 w-full px-4 md:px-8 lg:px-12 flex items-center justify-between gap-4">

          {/* Brand logo */}
          <a
            href="/"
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
          </a>

          {/* Header navigation */}
          <nav className="flex items-center gap-3 sm:gap-5">

            <a
              href="/"
              className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors text-sm"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
              <span>Back to Home</span>
            </a>

            <span className="w-1 h-1 rounded-full bg-outline-variant hidden sm:block"></span>

            <a
              href="/support"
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

          {/* ================= LEFT: LOGIN FORM ================= */}

          <section className="lg:col-span-6 flex flex-col justify-between bg-white rounded-xl p-5 md:p-6">

            <div>

              {/* Login branding */}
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

              {/* Welcome heading */}
              <div className="mb-5 text-center">

                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Welcome Back!
                </h1>

                <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                  Sign in to continue making a tangible difference.
                </p>

              </div>

              {/* Social login buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">

                {/* Google login */}
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-surface-container-low hover:bg-surface-container rounded-lg text-on-surface font-label-md text-label-md transition-colors"
                >

                  <svg
                    className="w-5 h-5 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />

                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />

                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />

                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>

                  <span>Continue with Google</span>

                </button>

                {/* Single Sign-On */}
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-surface-container-low hover:bg-surface-container rounded-lg text-on-surface font-label-md text-label-md transition-colors"
                >

                  <span className="material-symbols-outlined text-[18px] text-tertiary">
                    key
                  </span>

                  <span>Single Sign-On</span>

                </button>

              </div>

              {/* Email login divider */}
              <div className="relative flex items-center justify-center my-4">

                <div className="w-full h-px bg-surface-variant"></div>

                <span className="absolute bg-white px-3 font-label-sm text-label-sm text-outline tracking-wider uppercase whitespace-nowrap">
                  Or continue with email
                </span>

              </div>

              {/* ================= LOGIN FORM ================= */}

              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-3"
              >

                {/* Email field */}
                <div className="flex flex-col gap-1.5">

                  <label
                    htmlFor="login-email"
                    className="font-label-md text-label-md text-on-surface"
                  >
                    Email Address
                  </label>

                  <div className="relative flex items-center">

                    <span className="material-symbols-outlined absolute left-3 text-[18px] text-outline pointer-events-none">
                      mail
                    </span>

                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@organization.org"
                      autoComplete="email"
                      required
                      className="w-full bg-white rounded-lg py-2.5 pl-10 pr-3 text-on-surface font-body-md text-body-md placeholder:text-outline-variant border border-outline-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-fixed transition-all"
                    />

                  </div>
                </div>

                {/* Password field */}
                <div className="flex flex-col gap-1.5">

                  <label
                    htmlFor="login-password"
                    className="font-label-md text-label-md text-on-surface"
                  >
                    Password
                  </label>

                  <div className="relative flex items-center">

                    <span className="material-symbols-outlined absolute left-3 text-[18px] text-outline pointer-events-none">
                      lock
                    </span>

                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••••••"
                      autoComplete="current-password"
                      required
                      className="w-full bg-white rounded-lg py-2.5 pl-10 pr-10 text-on-surface font-body-md text-body-md placeholder:text-outline-variant border border-outline-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-fixed transition-all"
                    />

                    {/* Password visibility button */}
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

                {/* Remember me and forgot password */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-on-surface-variant font-label-md text-label-md pt-1">

                  <label className="flex items-center gap-2 cursor-pointer">

                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="w-4 h-4 accent-primary-container cursor-pointer"
                    />

                    <span>Remember me for 30 days</span>

                  </label>

                  {/* Correct Forgot Password link */}
                  <Link
                    to="/forgot-password"
                    className="text-primary-container hover:text-primary hover:underline transition-colors"
                  >
                    Forgot Password?
                  </Link>

                </div>

                {/* Login error message */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 text-red-600 text-[12px]"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      error
                    </span>

                    <span>{error}</span>
                  </div>
                )}

                {/* Sign in button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-1 py-3 px-4 bg-primary-container hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed text-white font-label-lg text-label-lg rounded-xl flex items-center justify-center gap-2 transition-colors"
                >

                  <span>{loading ? "Signing In..." : "Sign In to ShareBite"}</span>

                  <span className="material-symbols-outlined text-[18px]">
                    {loading ? "hourglass_empty" : "arrow_forward"}
                  </span>

                </button>

              </form>

              {/* Registration link */}
              <div className="mt-4 text-center">

                <p className="font-body-md text-body-md text-on-surface-variant">
                  Don't have an account?

                  <a
                    href="/register"
                    className="text-primary-container font-label-lg text-label-lg hover:underline ml-1"
                  >
                    Create an account
                  </a>
                </p>

              </div>

            </div>

            {/* Security information */}
            <div className="mt-5 bg-surface-container-low rounded-lg p-3 flex items-center justify-center gap-2 text-center">

              <span className="material-symbols-outlined text-[16px] text-primary">
                verified_user
              </span>

              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Secure Login • Your information is protected
              </span>

            </div>

          </section>

          {/* ================= RIGHT: COMMUNITY PANEL ================= */}

          <section className="lg:col-span-6 flex flex-col justify-between bg-surface-container-high rounded-xl overflow-hidden p-5 md:p-6 relative min-h-[420px]">

            {/* Top information badges */}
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

            {/* Community image from Stitch design */}
            <div className="relative z-0 my-auto rounded-lg overflow-hidden bg-surface-container">

              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVOgFOWVV-niLjOvCimOz_5j0s1htSyzmZu0dulMJu0oxxJTDvayncUTl_9k6utjjQ35KlNFiRqlUJprwEGB7laxNcwv2DHCbq08gXfFK9AiFK2Eh-AiuxZ6osDYDhJn9am_R8R6fMb-kpk7-1mJifATviYGk0UC2p_pDGX_5AqsJpLTKf8Dzho89KDGmmzlFx8W9dsKn2S3DEjqk2eN_e79yKNrWlS5ei0T05qOo"
                alt="Community volunteers sharing food"
                className="w-full h-auto max-h-[340px] object-cover"
              />

            </div>

            {/* Community impact message */}
            <div className="relative z-10 mt-4 bg-white/95 rounded-xl p-4 shadow-sm flex items-start gap-3">

              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0 mt-0.5">

                <span className="material-symbols-outlined text-[18px]">
                  auto_awesome
                </span>

              </div>

              <div className="flex flex-col">

                <p className="font-body-md text-body-md text-on-surface leading-snug">
                  "In the past 30 days, over{" "}
                  <span className="font-bold text-primary">
                    48,000 meals
                  </span>{" "}
                  were rescued across our local network. Welcome back to the mission."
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
