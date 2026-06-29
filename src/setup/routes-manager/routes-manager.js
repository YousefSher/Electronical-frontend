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
import MessagingPage from "../../pages/messaging/messaging.js";
import Chatbot from "../../pages/chatbot/Chatbot.js";
import DiscussionBoard from "../../pages/discussion-board/discussionBoard.js";
import PostDetail from "../../pages/discussion-board/postDetail.js";
import CreatePost from "../../pages/discussion-board/createPost.js";

// ── Teammate's Imports (Incoming) ──
// import Marketplace from "../../pages/marketplace/marketplace.js";
// import ListingDetail from "../../pages/marketplace/listing-detail.js";
// Refurbishment Marketplace
import Marketplace from "../../pages/marketplace/marketplace.js";
import ListingDetail from "../../pages/marketplace/listing-detail.js";
import MarketplaceDashboard from "../../pages/marketplace/dashboard.js";
import MarketplaceOrderDetail from "../../pages/marketplace/orderDetail.js";
import ProductDetails from "../../pages/product-details/product-details.js";

// ── Your Imports (Mine) ──
import StorePage from "../../pages/store-page/store-page.js";
import CartPage from "../../pages/cart-page/cartPage.js";
import MyOrders from "../../pages/my-orders/MyOrders.js";
import OrderDetail from "../../pages/order-detail/OrderDetail.js";
import StoreOrders from "../../pages/store-orders/StoreOrders.js";
import { ActivateMessage } from "../../pages/activation/activateMessage.js";
import { ActivatePage } from "../../pages/activation/activatePage.js";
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
            <Route path="/activate" element={<ActivatePage />} />
            <Route path="/activate-message" element={<ActivateMessage />} />

            {/* ── Store application ── */}
            <Route path="/store/application-step2" element={
                <ProtectedRoute roles={[Roles.Customer]}><StoreApplicationStep2 /></ProtectedRoute>} />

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
                <ProtectedRoute roles={allRoles}><MarketplaceOrderDetail /></ProtectedRoute>} />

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
            <Route path="/product-details/:productId" element={
                <ProtectedRoute roles={allRoles}><ProductDetails /></ProtectedRoute>} />
            <Route path="/visual-finder" element={
                <ProtectedRoute roles={allRoles}><ImageSearch /></ProtectedRoute>} />
            <Route path="/cart" element={
                <ProtectedRoute roles={allRoles}><CartPage /></ProtectedRoute>} />
            <Route path="/orders" element={
                <ProtectedRoute roles={allRoles}><MyOrders /></ProtectedRoute>} />
            <Route path="/orders/:orderId" element={
                <ProtectedRoute roles={allRoles}><OrderDetail /></ProtectedRoute>} />
            <Route path="/store-orders" element={
                <ProtectedRoute roles={[Roles.StoreOwner, Roles.SuperAdmin]}><StoreOrders /></ProtectedRoute>} />

            <Route path="/chatbot" element={
                <ProtectedRoute roles={allRoles}><Chatbot /></ProtectedRoute>} />

            {/* Discussion Board Routes */}
            <Route path="/discussions" element={
                <ProtectedRoute roles={allRoles}><DiscussionBoard /></ProtectedRoute>} />
            <Route path="/discussions/post/:id" element={
                <ProtectedRoute roles={allRoles}><PostDetail /></ProtectedRoute>} />
            <Route path="/discussions/create" element={
                <ProtectedRoute roles={allRoles}><CreatePost /></ProtectedRoute>} />

            {/* Messaging: DM conversations + notifications in one page */}
            <Route path="/messaging" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />
            <Route path="/messaging/:chat" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />
            <Route path="/inbox" element={
                <ProtectedRoute roles={allRoles}><MessagingPage /></ProtectedRoute>} />

            {/* ── Store Page (Yours) ── */}
            <Route path="/store-page/:id" element={
                <ProtectedRoute roles={allRoles}>
                    <StorePage />
                </ProtectedRoute>}
            />

            <Route path="/admin-panel" element={
                <ProtectedRoute roles={[Roles.Admin, Roles.SuperAdmin]}>
                    <AdminPanel />
                </ProtectedRoute>} />
        </Routes>
    );
}