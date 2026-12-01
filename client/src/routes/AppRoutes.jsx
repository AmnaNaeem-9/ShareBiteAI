
import { Routes, Route } from "react-router-dom";

// ================= AUTH PAGES =================
import LandingPage from "../pages/auth/LandingPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPage from "../pages/auth/ResetPassword";

// ================= DONOR PAGES =================
import DonorDashboard from "../pages/donor/DonorDashboard";
import AIRecommendations from "../pages/donor/AIRecommendations";
import AddFoodDonation from "../pages/donor/AddFoodDonation";
import DonationHistory from "../pages/donor/DonationHistory";
import DonorProfile from "../pages/donor/DonorProfile";
import DonorSettings from "../pages/donor/DonorSettings";

// ================= RECIPIENT PAGES =================
import NGODashboard from "../pages/recipient/NGODashboard";
import AvailableFoodDonations from "../pages/recipient/AvailableFoodDonations";
import DonationRequestManagement from "../pages/recipient/DonationRequestManagement";
import OrganizationProfile from "../pages/recipient/OrganizationProfile";
import RecipientSettings from "../pages/recipient/RecipientSettings";




function AppRoutes() {
  return (
    <Routes>

      {/* ================= PUBLIC ROUTES ================= */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Password Recovery */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPage />} />
      <Route path="/reset-password/:token" element={<ResetPage />} />


      {/* ================= DONOR ROUTES ================= */}
      <Route path="/donor/dashboard" element={<DonorDashboard />} />
      <Route path="/donor/ai-recommendations" element={<AIRecommendations />} />
      <Route path="/donor/add-donation" element={<AddFoodDonation />} />
      <Route path="/donor/history" element={<DonationHistory />} />
      <Route path="/donor/profile" element={<DonorProfile />} />
      <Route path="/donor/settings" element={<DonorSettings />} />


      {/* ================= RECIPIENT ROUTES ================= */}
      <Route path="/recipient/dashboard" element={<NGODashboard />} />
      <Route path="/recipient/available-food" element={<AvailableFoodDonations />} />
      <Route path="/recipient/manage-requests" element={<DonationRequestManagement />} />
      <Route path="/recipient/profile" element={<OrganizationProfile />} />
      <Route path="/recipient/settings" element={<RecipientSettings />} />


     

    </Routes>
  );
}

export default AppRoutes;
