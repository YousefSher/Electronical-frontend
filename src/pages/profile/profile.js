import { getProfileValues, updateProfile } from "./profileApi/profileService.js";
import { LocationPicker } from "../store-application/components/location-picker.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./profile.style.css";
import Alert from "../../common/alert/Alert.js";
import NavBar from "../../common/Navbar/Navbar.js";
export default function ProfilePage() {
    const { user, loading: authLoading, logout } = useAuth();
    const navigate = useNavigate();
    const canEdit = !!user;
    const [editMode, setEditMode] = useState(false);
    const [mapOpen, setMapOpen] = useState(false);
    const [values, setValues] = useState(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [form, setForm] = useState(null);
    const [prevData, setPrevData] = useState(null);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            navigate("/login");
            return;
        }

        async function fetchProfile() {
            try {
                setLoading(true);

                const data = await getProfileValues();
                setValues(data);
                const addressesArray = Array.isArray(data.addresses)
                    ? data.addresses
                    : data.addresses?.$values || [];
                const initialForm = {
                    fullName: data.profileInfo?.fullName || "",
                    username: data.profileInfo?.username || "",
                    email: data.profileInfo?.email || "",
                    creationDate: data.profileInfo?.accountCreationDate || "",
                    phone: data.phoneNumber || "",
                    locations: addressesArray,
                    defaultLocationId:
                        addressesArray.find(a => a.isDefault)?.id || null
                };

                setForm(initialForm);
                setPrevData({
                    fullName: data.profileInfo?.fullName || "",
                    username: data.profileInfo?.username || "",
                    phone: data.phoneNumber || "",
                    locations: addressesArray
                });

            } catch (err) {
                setAlert({
                    id: Date.now(),
                    statusCode: 500,
                    message: err.message || "Failed to load profile."
                });
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, [user, authLoading,navigate]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    }
    function addLocation(location) {
        const newLoc = {
            id: crypto.randomUUID(),
            fullAddress: location.fullAddress,
            latitude: location.latitude,
            longitude: location.longitude,
            openingTime:
                (location.openingTime ?? "").length === 5
                    ? location.openingTime + ":00"
                    : location.openingTime,

            closingTime:
                (location.closingTime ?? "").length === 5
                    ? location.closingTime + ":00"
                    : location.closingTime,
        isDefault: false
        };

        setForm(prev => ({
            ...prev,
            locations: [...prev.locations, newLoc]
        }));

        setMapOpen(false);
    }

    function removeLocation(id) {
        if (id === form.defaultLocationId) {
            setAlert({
                id: Date.now(),
                statusCode: 400,
                message: "Cannot remove default location. Please set another location as default before removing this one."
            });
            return;
        }
        setForm(prev => ({
            ...prev,
            locations: prev.locations.filter(loc => loc.id !== id)
        }));
    }

    function setDefaultLocation(id) {
        setForm(prev => ({
            ...prev,
            defaultLocationId: id,
            locations: prev.locations.map(loc => ({ ...loc, isDefault: loc.id === id }))
        }));
    }

    async function handleEdit() {
        if (!editMode) {
            setEditMode(true);
            return;
        }
        try {
            setAlert(null);
            await updateProfile(form, prevData);
            const data = await getProfileValues();
            setValues(data);

            const addressesArray = Array.isArray(data.addresses)
                ? data.addresses
                : data.addresses?.$values || [];

            setForm({
                fullName: data.profileInfo?.fullName || "",
                username: data.profileInfo?.username || "",
                email: data.profileInfo?.email || "",
                creationDate: data.profileInfo?.accountCreationDate || "",
                phone: data.phoneNumber || "",
                locations: addressesArray,
                defaultLocationId: addressesArray.find(a => a.isDefault)?.id || null
            });

            setPrevData({
                fullName: data.profileInfo?.fullName || "",
                username: data.profileInfo?.username || "",
                phone: data.phoneNumber || "",
                locations: addressesArray
            });
            setEditMode(false);
        } catch (err) {
            setAlert({ id: Date.now(),statusCode: 500, message: err.message || "Failed to update profile." });
        }
    }

    function handleCancelEdit() {
        const addressesArray = Array.isArray(values.addresses)
            ? values.addresses
            : values.addresses?.$values || [];

        setForm({
            fullName: values.profileInfo?.fullName || "",
            username: values.profileInfo?.username || "",
            email: values.profileInfo?.email || "",
            creationDate: values.profileInfo?.accountCreationDate || "",
            phone: values.phoneNumber || "",
            locations: addressesArray,
            defaultLocationId: addressesArray.find(a => a.isDefault)?.id || null
        });
        setEditMode(false);
    }

    if (loading) return <div className="profile-status">Loading profile...</div>;
    if (!form) return <div className="profile-status error">Could not load profile.</div>;

    return (
        <>
        <NavBar user={user} onLogout={logout} />
        <div className="profile-container">
            <div className="profile-header">
                <div className="profile-avatar">
                    {form.username?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className="profile-header-info">
                    <h2>{form.username}</h2>
                    <span className={`role-badge role-${user?.role}`}>
                        {user?.role}
                    </span>
                </div>
            </div>


            {alert && (
                <Alert
                    key={alert.id}
                    message={alert.message}
                    statusCode={alert.statusCode}
                />
            )}

            <div className="profile-section">
                <h3 className="section-title">Personal Information</h3>
                <div className="profile-grid">
                    <div className="profile-field">
                        <label>Full Name</label>
                        <input
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            disabled={!editMode}
                            type="text"
                            maxLength={50}
                            minLength={3}
                            placeholder="Full Name"
                        />
                    </div>
                    <div className="profile-field">
                        <label>Username</label>
                        <input
                            name="username"
                            value={form.username}
                            minLength={3}
                            maxLength={20}
                            onChange={handleChange}
                            disabled={!editMode}
                            type="text"
                            placeholder="Username"
                        />
                    </div>
                    <div className="profile-field">
                        <label>Email</label>
                        <input
                            name="email"
                            value={form.email}
                            disabled
                            type="email"
                        />
                    </div>
                    <div className="profile-field">
                        <label>Account Created</label>
                        <input
                            name="creationDate"
                            value={new Date(form.creationDate).toLocaleDateString()}
                            disabled
                            type="text"
                        />
                    </div>
                </div>
            </div>
            <div className="profile-section">
                <h3 className="section-title">Phone Number</h3>
                <div className="profile-field phone-field">
                    <input
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        disabled={!editMode}
                        type="tel"
                        placeholder="Phone number"
                    />
                    {editMode && form.phone && (
                        <button
                            className="btn-danger-sm"
                            onClick={() => setForm(prev => ({ ...prev, phone: "" }))}
                        >
                            Remove
                        </button>
                    )}
                </div>
            </div>
            <div className="profile-section">
                <div className="section-header">
                    <h3 className="section-title">Saved Locations</h3>
                    {editMode && (
                        <button className="btn-secondary" onClick={() => setMapOpen(true)}>
                            + Add Location
                        </button>
                    )}
                </div>
                {!form.locations || form.locations.length === 0 ? (
                    <p className="empty-state">No saved locations.</p>
                ) : (
                    <div className="location-list">
                        {form.locations.map((loc) => (
                            <div
                                key={loc.id}
                                className={`location-card ${loc.isDefault ? "location-default" : ""}`}
                            >
                                <div className="location-info">
                                    <p>{loc.fullAddress || `${loc.latitude?.toFixed(4)}, ${loc.longitude?.toFixed(4)}`}</p>
                                    {loc.isDefault && <span className="default-badge">Default</span>}
                                </div>
                                {editMode && (
                                    <div className="location-actions">
                                        {!loc.isDefault && (
                                            <button
                                                className="btn-secondary-sm"
                                                onClick={() => setDefaultLocation(loc.id)}
                                            >
                                                Set Default
                                            </button>
                                        )}
                                        {!loc.isDefault && (
                                            <button
                                                className="btn-danger-sm"
                                                onClick={() => removeLocation(loc.id)}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                {mapOpen && (
                    <LocationPicker onSave={addLocation} onClose={() => setMapOpen(false)} timeFields={false} autoFillAddress={true} />
                )}
            </div>
            <div className="profile-actions">
                {canEdit && (
                    <>
                        {editMode ? (
                            <>
                                <button className="btn-primary" onClick={handleEdit}>Save</button>
                                <button className="btn-ghost" onClick={handleCancelEdit}>Cancel</button>
                            </>
                        ) : (
                            <button className="btn-primary" onClick={handleEdit}>Edit Profile</button>
                        )}
                        <button className="btn-ghost" onClick={() => navigate("/forgot-password")}>
                            Change Password
                        </button>
                        <button className="btn-ghost" onClick={() => navigate("/orders")}>
                            My Orders
                        </button>
                        {(user?.role === "StoreOwner" || user?.role === "SuperAdmin") && (
                            <button className="btn-ghost" onClick={() => navigate("/store-orders")}>
                                Store Orders
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
        </>
    );
}