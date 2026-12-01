
import { Link } from "react-router-dom";

// ShareBite AI Landing Page
export default function LandingPage() {
  return (
    <div className="min-h-screen w-full bg-surface text-on-surface">

      {/* ================= HEADER ================= */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl shadow-sm">
        <div className="max-w-7xl mx-auto h-16 md:h-20 px-4 md:px-8 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white">
              <span className="material-symbols-outlined">eco</span>
            </div>

            <div>
              <h2 className="font-title-md text-title-md font-bold">
                ShareBite <span className="text-primary">AI</span>
              </h2>
              <p className="text-xs text-tertiary">
                Rescue • Relieve • Nourish
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <a href="#home" className="text-primary font-semibold">Home</a>
            <a href="#how-it-works" className="hover:text-primary">How It Works</a>
            <a href="#about" className="hover:text-primary">About Us</a>
            <a href="#impact" className="hover:text-primary">Our Impact</a>
          </nav>

          {/* Authentication buttons */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex px-5 py-2 rounded-full bg-white text-primary shadow-sm hover:bg-surface-container transition"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="inline-flex px-5 py-2 rounded-full bg-primary text-white hover:bg-primary-container transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-16 md:pt-20">

        {/* ================= HERO SECTION ================= */}
        <section
          id="home"
          className="px-4 md:px-8 py-10 lg:py-14 overflow-hidden"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

            {/* Hero text */}
            <div className="flex flex-col gap-5">

              <div className="w-fit rounded-full bg-tertiary-fixed/60 px-4 py-2 text-sm text-on-surface-variant">
                🌱 Together, we can make every bite matter
              </div>

              <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold leading-tight">
                Good Food{" "}
                <span className="text-primary">Deserves a</span>{" "}
                <span className="text-secondary">Second Chance.</span>
              </h1>

              <p className="text-lg text-on-surface-variant leading-relaxed max-w-xl">
                Connect surplus food with people who need it.
                ShareBite AI uses intelligent matching to prevent
                food waste, support food banks, and feed local
                communities.
              </p>

              {/* Hero buttons */}
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full hover:bg-primary-container transition"
                >
                  <span className="material-symbols-outlined">add_circle</span>
                  Donate Food
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-surface-container-high px-6 py-3 rounded-full hover:bg-surface-container-highest transition"
                >
                  <span className="material-symbols-outlined">search</span>
                  Find Food
                </Link>
              </div>

              {/* Trust information */}
              <div className="flex flex-wrap items-center gap-6 pt-3">

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-xs">
                    AI
                  </div>

                  <div>
                    <p className="font-semibold">Smart Food Matching</p>
                    <p className="text-sm text-tertiary">Intelligent recommendations</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    verified_user
                  </span>

                  <div>
                    <p className="font-semibold">Food Safety</p>
                    <p className="text-sm text-tertiary">Eligibility checks</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Hero image */}
            <div className="relative">
              <div className="absolute -top-4 -left-3 z-10 bg-white p-3 rounded-xl shadow-lg">
                <p className="text-sm font-semibold text-secondary">
                  ✨ AI Food Matching
                </p>
                <p className="text-sm">Connecting food with communities</p>
              </div>

              <div className="rounded-2xl overflow-hidden aspect-[4/3]">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAp9jNj4PDnNwRx0j9ANa9fdY2CqijPJfmIntBp5ZZ3DoRrBtvM-gPVi-vDQ_D4xtz3y2cpxakO-dr316Bge3eEP9mEAhjnp4m5hCe5S_hE9HbkEISX13VQcI0JbF1paUsVbKLE6YrUYNjo2r8YqzvMhzferBcr7cLWP9OqmpDotdHfZ18Al73OVJVMCV_dRNqNw87Vlflwadn1v0GmIwu_12I0jQvLXMRJ77SBjjA"
                  alt="Volunteers preparing food donations"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute -bottom-4 right-3 bg-white p-3 rounded-xl shadow-lg">
                <p className="font-bold text-primary">Food Rescue</p>
                <p className="text-sm text-on-surface-variant">
                  Every donation matters
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* ================= IMPACT STATISTICS ================= */}
        <section id="impact" className="bg-surface-container-low px-4 md:px-8 py-10">
          <div className="max-w-7xl mx-auto">

            <div className="text-center mb-8">
              <p className="text-primary uppercase tracking-widest text-sm font-bold">
                Our Mission
              </p>
              <h2 className="text-3xl font-bold mt-2">
                Making a Difference Together
              </h2>
              <p className="text-on-surface-variant mt-2">
                Every rescued meal is a step towards a better future.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {[
                {
                  icon: "restaurant",
                  number: "250,000+",
                  title: "Meals Rescued",
                  description: "Food reaching people in need",
                },
                {
                  icon: "storefront",
                  number: "1,200+",
                  title: "Food Donors",
                  description: "Businesses and individuals",
                },
                {
                  icon: "groups",
                  number: "450+",
                  title: "Partner Organizations",
                  description: "NGOs and community kitchens",
                },
                {
                  icon: "eco",
                  number: "180 Tons",
                  title: "Food Waste Reduced",
                  description: "Supporting a sustainable future",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-xl p-6"
                >
                  <span className="material-symbols-outlined text-primary text-3xl">
                    {item.icon}
                  </span>

                  <h3 className="text-3xl font-bold mt-4">
                    {item.number}
                  </h3>

                  <p className="font-semibold mt-1">{item.title}</p>

                  <p className="text-sm text-on-surface-variant mt-1">
                    {item.description}
                  </p>
                </div>
              ))}

            </div>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section id="how-it-works" className="px-4 md:px-8 py-12">
          <div className="max-w-7xl mx-auto">

            <div className="text-center max-w-2xl mx-auto mb-9">
              <p className="text-primary uppercase font-bold tracking-widest text-sm">
                Simple Process
              </p>

              <h2 className="text-3xl md:text-4xl font-bold mt-2">
                Smart Food Rescue in 3 Simple Steps
              </h2>

              <p className="text-on-surface-variant mt-3">
                Our platform connects food donors with organizations
                that need food through intelligent matching.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {[
                {
                  number: "01",
                  icon: "photo_camera",
                  title: "Donate Surplus Food",
                  description:
                    "Donors list their available food, quantity, location, and collection deadline.",
                },
                {
                  number: "02",
                  icon: "psychology",
                  title: "AI Finds a Match",
                  description:
                    "Our matching system recommends eligible recipients based on their needs and location.",
                },
                {
                  number: "03",
                  icon: "volunteer_activism",
                  title: "Food Reaches People",
                  description:
                    "Recipients accept donations and arrange collection before the food deadline.",
                },
              ].map((step) => (
                <div
                  key={step.number}
                  className="bg-white rounded-2xl p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-bold">
                      {step.number}
                    </span>

                    <span className="material-symbols-outlined text-primary text-3xl">
                      {step.icon}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold">{step.title}</h3>

                  <p className="text-on-surface-variant leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}

            </div>
          </div>
        </section>

        {/* ================= WHO CAN JOIN ================= */}
        <section className="bg-surface-container-low px-4 md:px-8 py-12">
          <div className="max-w-7xl mx-auto">

            <div className="text-center mb-9">
              <p className="text-primary uppercase tracking-widest text-sm font-bold">
                Our Community
              </p>

              <h2 className="text-3xl font-bold mt-2">
                Who Can Join ShareBite AI?
              </h2>

              <p className="text-on-surface-variant mt-2">
                Everyone can play a role in reducing food waste.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {[
                {
                  icon: "storefront",
                  title: "Food Donors",
                  description:
                    "Donate surplus food and help reduce unnecessary waste.",
                },
                {
                  icon: "volunteer_activism",
                  title: "NGOs & Charities",
                  description:
                    "Receive suitable food donations for your communities.",
                },
                {
                  icon: "bakery_dining",
                  title: "Grocers & Bakeries",
                  description:
                    "Connect unsold food with organizations that need it.",
                },
                {
                  icon: "directions_bike",
                  title: "Volunteers",
                  description:
                    "Support local food collection and delivery efforts.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-xl p-6 flex flex-col gap-3"
                >
                  <span className="material-symbols-outlined text-primary text-3xl">
                    {item.icon}
                  </span>

                  <h3 className="text-xl font-bold">{item.title}</h3>

                  <p className="text-on-surface-variant text-sm leading-relaxed">
                    {item.description}
                  </p>

                  <Link
                    to="/register"
                    className="text-primary font-semibold mt-2 hover:underline"
                  >
                    Join Now →
                  </Link>
                </div>
              ))}

            </div>
          </div>
        </section>

        {/* ================= ABOUT / MISSION ================= */}
        <section id="about" className="px-4 md:px-8 py-12">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

            <div className="rounded-2xl overflow-hidden">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAuKOun27DiormV9q7tuTA38b1lN9ukzReUrutKDenb9KtKBLDMPC7MpottDYU8erVUQj5cfE9LGywd4hRf5uh1Bm2GdaLcORJ6AsHuCIzqzfOe1SZh_PZg9OaG59SmYQi90mH23cZ9_A7nSz_ejMjM0KCjs10zYLQHNS9oeGdBKb1LENIhIYGrmWoaI8zikLo7GESSvrcL88H6mnkzJ9bBy0ZyPP9T7-u9JlvFK8g"
                alt="Community members sharing a meal"
                className="w-full h-[350px] object-cover"
              />
            </div>

            <div className="flex flex-col gap-5">

              <p className="text-primary uppercase tracking-widest font-bold text-sm">
                Our Philosophy
              </p>

              <h2 className="text-3xl md:text-4xl font-bold">
                Turning Surplus into Smiles.
              </h2>

              <p className="text-on-surface-variant leading-relaxed">
                Good food should never go to waste while people in our
                communities struggle to find their next meal. ShareBite AI
                helps bridge this gap by connecting food donors with
                organizations that serve people in need.
              </p>

              <p className="text-on-surface-variant leading-relaxed">
                Our mission is to make food redistribution more organized,
                accessible, and efficient through technology.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                {[
                  ["favorite", "Compassion"],
                  ["speed", "Efficiency"],
                  ["groups", "Community"],
                ].map(([icon, title]) => (
                  <div
                    key={title}
                    className="bg-surface-container-low rounded-xl p-4"
                  >
                    <span className="material-symbols-outlined text-primary text-2xl">
                      {icon}
                    </span>
                    <p className="font-semibold mt-2">{title}</p>
                  </div>
                ))}

              </div>
            </div>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="px-4 md:px-8 py-10">
          <div className="max-w-7xl mx-auto bg-primary rounded-3xl p-8 md:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-7">

            <div className="max-w-2xl">
              <p className="text-primary-fixed uppercase tracking-widest text-sm font-bold">
                Join the Movement
              </p>

              <h2 className="text-3xl md:text-4xl font-bold mt-3">
                Be Part of the Change.
              </h2>

              <p className="mt-4 text-primary-fixed leading-relaxed">
                Whether you have surplus food to share or run a community
                kitchen, your actions can help make a difference.
              </p>
            </div>

            <Link
              to="/register"
              className="shrink-0 bg-secondary-container text-on-secondary-container px-7 py-4 rounded-full font-bold hover:bg-secondary-fixed transition"
            >
              Join ShareBite AI Today →
            </Link>

          </div>
        </section>

      </main>

      {/* ================= FOOTER ================= */}
      <footer className="bg-surface-container-low px-4 md:px-8 py-10">
        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {/* Brand information */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center">
                  <span className="material-symbols-outlined">eco</span>
                </div>

                <h2 className="text-xl font-bold">
                  ShareBite <span className="text-primary">AI</span>
                </h2>
              </Link>

              <p className="text-secondary font-semibold mt-4">
                Because Every Bite Matters.
              </p>

              <p className="text-on-surface-variant max-w-sm mt-3">
                Connecting surplus food with communities that need it.
                Turning food waste into meaningful impact.
              </p>
            </div>

            {/* Platform links */}
            <div>
              <h3 className="font-bold mb-4">Platform</h3>

              <div className="flex flex-col gap-3 text-on-surface-variant">
                <a href="#home" className="hover:text-primary">Home</a>
                <a href="#how-it-works" className="hover:text-primary">How It Works</a>
                <a href="#impact" className="hover:text-primary">Our Impact</a>
                <a href="#about" className="hover:text-primary">About Us</a>
              </div>
            </div>

            {/* Account links */}
            <div>
              <h3 className="font-bold mb-4">Get Started</h3>

              <div className="flex flex-col gap-3 text-on-surface-variant">
                <Link to="/login" className="hover:text-primary">Login</Link>
                <Link to="/register" className="hover:text-primary">Create Account</Link>
                <a href="mailto:support@sharebite.ai" className="hover:text-primary">
                  Contact Support
                </a>
              </div>
            </div>

          </div>

          <div className="mt-9 pt-5 flex flex-col sm:flex-row justify-between gap-3 text-sm text-on-surface-variant">
            <p>© 2026 ShareBite AI. All rights reserved.</p>
            <p>Because Every Bite Matters.</p>
          </div>

        </div>
      </footer>

    </div>
  );
}
