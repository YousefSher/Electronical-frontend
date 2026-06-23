import { useState, useEffect } from "react";
import { LocationPicker } from "./components/location-picker.js";
import logo from "../../assets/brand/logo.png";
import { useLocation, useNavigate } from "react-router-dom";
import { StoreOwnerApplication } from "../../setup/auth/authService.js";
import Alert from "../../common/alert/Alert.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import "./store-form.style.css";

export default function StoreApplicationStep2(){
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [alertData, setAlertData] = useState(null);
    const [locations, setLocations] = useState([]);
    const [mapOpen, setMapOpen] = useState(false);
    
    // ✅ All camelCase to match input names
    const [form, setForm] = useState({
        storeName: "",
        ownerName: user?.username || "",
        nationalId: "",
        trn: "",
        speciality: "",
        refundPolicy: ""
    });

    const registeredUser = location.state?.registeredUser;
    const userId = user?.userId || registeredUser?.UserId;

    useEffect(() => {
        if (user === null && registeredUser === undefined) {
            const timer = setTimeout(() => navigate("/login"), 1000);
            return () => clearTimeout(timer);
        }
    }, [user, registeredUser, navigate]);

    function updateField(e){
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function addLocation(location) {
        setLocations(prev => [...prev, location]);
    }

    function removeLocation(index){
        setLocations(prev => prev.filter((_, i) => i !== index));
    }

    async function handleSubmit(e){
        e.preventDefault();

        if (locations.length === 0){
            setAlertData({ message: "Please add at least one location", statusCode: 400, id: Date.now() });
            return;
        }

        // ✅ Format locations with correct field names
        const formattedLocations = locations.map(loc => ({
            latitude: loc.latitude,
            longitude: loc.longitude,
            openingTime: loc.openingTime.length === 5 ? loc.openingTime + ":00" : loc.openingTime,
            closingTime: loc.closingTime.length === 5 ? loc.closingTime + ":00" : loc.closingTime
        }));

        // ✅ Payload with correct casing to match backend DTO
        const payload = {
            UserId: userId,
            StoreName: form.storeName,
            OwnerName: form.ownerName,
            OwnerNationalID: form.nationalId,
            TRN: form.trn,
            Specialty: parseInt(form.speciality),  // ✅ convert to number
            RefundPolicy: form.refundPolicy,
            Locations: formattedLocations
        };

        console.log("SENDING:", payload);

        try {
            await StoreOwnerApplication(
                payload.UserId,
                payload.StoreName,
                payload.OwnerName,
                payload.OwnerNationalID,
                payload.TRN,
                payload.Specialty,
                payload.RefundPolicy,
                payload.Locations
            );
            setAlertData({ 
                message: "Registration successful! Please check your email to activate your account.", 
                statusCode: 200, 
                id: Date.now() 
            });
            setTimeout(() => navigate("/"), 2000);
        } catch (error) {
            setAlertData({ 
                message: error.message,
                statusCode: error.status || 500, 
                id: Date.now() 
            });
        }
    }

    return(
        <div className="store-application-page">
            {alertData && (
                <Alert statusCode={alertData.statusCode} message={alertData.message} key={alertData.id} />
            )}

            <div className="form-header">
                <img src={logo} alt="logo"/>
                <p>Fill up the Store application form to become a partner and create the account!</p>
            </div>

            <form className="store-form" onSubmit={handleSubmit}>
                <div className="grid">
                    <div>
                        <label>Store name</label>
                        <input 
                            name="storeName" 
                            placeholder="Store name" 
                            onChange={updateField} 
                            required 
                            type="text" 
                            maxLength={50} 
                            value={form.storeName}
                        />
                    </div>
                    <div>
                        <label>Owner name</label>
                        <input 
                            name="ownerName" 
                            placeholder="Owner name" 
                            onChange={updateField} 
                            required 
                            type="text" 
                            maxLength={50} 
                            value={form.ownerName}
                        />
                    </div>
                    <div>
                        <label>Owner national ID</label>
                        <input 
                            name="nationalId" 
                            placeholder="14-digit ID" 
                            onChange={updateField} 
                            required 
                            type="text" 
                            maxLength={14} 
                            value={form.nationalId}
                        />
                    </div>
                    <div>
                        <label>Tax Registration Number</label>
                        <input 
                            name="trn" 
                            placeholder="9-digit TRN" 
                            onChange={updateField} 
                            required 
                            type="text" 
                            maxLength={9} 
                            value={form.trn}
                        />
                    </div>
                    <div>
                        <label>Speciality</label>
                        <select 
                            name="speciality" 
                            value={form.speciality} 
                            onChange={updateField} 
                            required
                        >
                            <option value="" disabled>Select speciality</option>
                            <option value="0">New</option>
                            <option value="1">Refurbished</option>
                            <option value="2">Both</option>
                        </select>
                    </div>
                    <div>
                        <label>Locations</label>
                        <button 
                            type="button" 
                            className="location-btn" 
                            onClick={() => setMapOpen(true)}
                        >
                            Add Location
                        </button>
                        <div className="location-list">
                            {locations.map((loc, index) => (
                                <div key={index} className="location-card">
                                    <p>{loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}</p>
                                    <p>{loc.openingTime} - {loc.closingTime}</p>
                                    <button 
                                        type="button" 
                                        onClick={() => removeLocation(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="full-width">
                        <label>Refund Policy</label>
                        <textarea
                            name="refundPolicy"
                            placeholder="Describe your store's refund policy..."
                            onChange={updateField}
                            maxLength={500}
                            rows={4}
                            value={form.refundPolicy}
                        />
                    </div>
                </div>

                <button type="submit" className="submit-btn">
                    Send Form
                </button>
            </form>

            {mapOpen && (
                <LocationPicker
                    onSave={addLocation}
                    onClose={() => setMapOpen(false)}
                    timeFields={true}
                />
            )}
        </div>
    );
}