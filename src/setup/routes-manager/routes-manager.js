import { Routes, Route } from "react-router-dom";
import Auth from "./../../pages/auth-pages/auth-pages.js";
import ProtectedRoute from "./ProtectedRoute.js";
import ProfilePage from "../../pages/profile/profile.js";
import AdminPanel from "../../pages/admin/adminPanel.js";
import StoreApplicationStep2 from "../../pages/storeApplication/store-form.js";
export default function RoutesManager() {
    const Roles = {
        Admin: "Admin",
        Admin: "SuperAdmin",
        StoreOwner: "StoreOwner",
        Customer: "Customer"
    };
    return (
        <Routes>
            <Route path="/login" element={<Auth />} />
            <Route path="/" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/activate" element={<Auth />} />
            <Route path="/store/application-step2" element={<StoreApplicationStep2 />} />
            <Route path="/profile/:userId" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.StoreOwner,Roles.Customer]}>
                    <ProfilePage />
                </ProtectedRoute>} 
            />
            <Route path="/AdminPanel" element={
                <ProtectedRoute roles={[Roles.Admin,Roles.SuperAdmin]}>
                    <AdminPanel />
                </ProtectedRoute>} 
            />
        </Routes>
    );
}