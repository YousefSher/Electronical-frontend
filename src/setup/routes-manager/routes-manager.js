import { BrowserRouter, Routes, Route } from "react-router-dom";
import Auth from "./../../pages/auth-pages/auth-pages.js";
import ProtectedRoute from "./ProtectedRoute.js";
export default function RoutesManager() {
    const Roles = {
        Admin: "Admin",
        StoreOwner: "StoreOwner",
        Customer: "Customer"
    };
    return (
    <BrowserRouter>
        <Routes>
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="//activate" element={<Auth />} />
            <ProtectedRoute path="/profile/:userId" allowedRoles={[Roles.Admin,Roles.StoreOwner,Roles.Customer]} element={<ProfilePage />} />
        </Routes>
    </BrowserRouter>
    );
}