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
import Messaging from "../../pages/messaging/messaging.js";
// import RefurbishmentMarket from "../../pages/refurbishment-market/RefurbishmentMarket.js";
// import DiscussionBoard from "../../pages/discussion-board/DiscussionBoard.js";
// import Cart from "../../pages/cart/Cart.js";
// import Inbox from "../../pages/inbox/Inbox.js";
// import StorePage from "../../pages/store-page/StorePage.js";
export default function RoutesManager() {
    const Roles = {
        Admin: "Admin",
        SuperAdmin: "SuperAdmin",
        StoreOwner: "StoreOwner",
        Customer: "Customer"
    };
    return (
        <Routes>
            <Route path="/login" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password"  element={<ResetPasswordPage />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/activate" element={<Auth />} />
            <Route path="/store-search" element={<StoreSearch />} />
            <Route path="/store-search/:searchText" element={<StoreSearch />} />
            <Route path="/store-application" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <StoreApplicationStep2 />
                </ProtectedRoute>} 
            />
            <Route path="/" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Home />
                </ProtectedRoute>} 
            />
            <Route path="/home" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Home />
                </ProtectedRoute>} 
            />
            <Route path="/profile" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <ProfilePage />
                </ProtectedRoute>} 
            />
            <Route path="/products/:searchText" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <MarketplacePage />
                </ProtectedRoute>} 
            />
            <Route path="/products" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <MarketplacePage />
                </ProtectedRoute>} 
            />
            <Route path="/home" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Home />
                </ProtectedRoute>} 
            />
            <Route path="/visual-finder" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <ImageSearch />
                </ProtectedRoute>} 
            />
            <Route path="/messaging" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Messaging />
                </ProtectedRoute>}  
            />
            {/* <Route path="/refurbishment-market" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <RefurbishmentMarket />
                </ProtectedRoute>} 
            />
            <Route path="/messaging/:chat" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Messaging />
                </ProtectedRoute>} 
            />
            <Route path="/discussions" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <DiscussionBoard />
                </ProtectedRoute>} 
            />
            <Route path="/cart" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Cart />
                </ProtectedRoute>} 
            />
            <Route path="/inbox" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <Inbox />
                </ProtectedRoute>} 
            />
            <Route path="/store/:id" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer,Roles.SuperAdmin]}>
                    <StorePage />
                </ProtectedRoute>} 
            /> */}
            <Route path="/admin-panel" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.SuperAdmin]}>
                    <AdminPanel />
                </ProtectedRoute>} 
            />
        </Routes>
    );
}
