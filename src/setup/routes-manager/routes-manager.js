import { Routes, Route } from "react-router-dom";
import Auth from "./../../pages/auth-pages/auth-pages.js";
import ProtectedRoute from "./ProtectedRoute.js";
import ProfilePage from "../../pages/profile/profile.js";
import AdminPanel from "../../pages/admin/adminPanel.js";
import StoreApplicationStep2 from "../../pages/store-application/store-form.js";
import ResetPasswordPage from "../../pages/reset-password/ResetPasswordPage.js";
import ForgotPasswordPage from "../../pages/reset-password/FrogotPasswordPage.js";
import MarketplacePage from "../../pages/product-search/product-search.js";
import Home from "../../pages/home/Home.js";
import StoreSearch from "../../pages/store-search/store-search.js";
import ImageSearch from "../../pages/visual-identifier/visualIdentifier.js";
// Messaging now handles both DM conversations AND the notifications tab
import MessagingPage from "../../pages/messaging/messaging.js";
// Refurbishment Marketplace
import Marketplace from "../../pages/marketplace/marketplace.js";
import ListingDetail from "../../pages/marketplace/listing-detail.js";
import MarketplaceDashboard from "../../pages/marketplace/dashboard.js";
import OrderDetail from "../../pages/marketplace/orderDetail.js";

export default function RoutesManager() {
    const Roles = {
        Admin: "Admin",
        SuperAdmin: "SuperAdmin",
        StoreOwner: "StoreOwner",
        Customer: "Customer",
    };

    const allRoles = [Roles.Admin, Roles.SuperAdmin, Roles.StoreOwner, Roles.Customer];

    return (
        <Routes>
            {/* ── Public routes ── */}
            <Route path="/login" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/activate" element={<Auth />} />

            {/* ── Store application ── */}
            <Route path="/store/application-step2" element={<StoreApplicationStep2 />} />

            {/* ── Store search (public) ── */}
            <Route path="/store-search" element={<StoreSearch />} />
            <Route path="/store-search/:searchText" element={<StoreSearch />} />

            {/* ── Refurbishment Marketplace (public) ── */}
            <Route path="/refurbishment-market" element={<Marketplace />} />
            <Route path="/refurbishment-market/:listingId" element={<ListingDetail />} />

            {/* ── Marketplace Dashboard (protected) ── */}
            <Route path="/refurbishment-market/dashboard" element={
                <ProtectedRoute roles={allRoles}><MarketplaceDashboard /></ProtectedRoute>} />

            {/* ── Order Detail (protected) ── */}
            <Route path="/refurbishment-market/orders/:orderId" element={
                <ProtectedRoute roles={allRoles}><OrderDetail /></ProtectedRoute>} />

            {/* ── Protected routes ── */}
            <Route path="/" element={
                <ProtectedRoute roles={allRoles}><Home /></ProtectedRoute>} />
            <Route path="/home" element={
                <ProtectedRoute roles={allRoles}><Home /></ProtectedRoute>} />

            <Route path="/profile" element={
                <ProtectedRoute roles={allRoles}><ProfilePage /></ProtectedRoute>} />

            <Route path="/products" element={
                <ProtectedRoute roles={allRoles}><MarketplacePage /></ProtectedRoute>} />
            <Route path="/products/:searchText" element={
                <ProtectedRoute roles={allRoles}><MarketplacePage /></ProtectedRoute>} />

            <Route path="/visual-finder" element={
                <ProtectedRoute roles={allRoles}><ImageSearch /></ProtectedRoute>} />

            {/* Messaging: DM conversations + notifications in one page.
                /inbox redirects here too so old bell-link bookmarks still work. */}
            <Route path="/messaging" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />
            <Route path="/messaging/:chat" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />
            {/* /inbox now redirects to /messaging — kept alive so any
                existing bookmarks or nav links still land correctly.     */}
            <Route path="/inbox" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />

            <Route path="/admin-panel" element={
                <ProtectedRoute roles={[Roles.Admin, Roles.SuperAdmin]}>
                    <AdminPanel />
                </ProtectedRoute>} />
        </Routes>
    );
}