import { useState, useEffect } from "react";
import { LocationPicker } from "./components/location-picker.js";
import logo from "../../assets/brand/logo.png";
import { useNavigate } from "react-router-dom";
import { storeOwnerApplication } from "./API/storeApplicationSerice.js";
import Alert from "../../common/alert/Alert.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import "./store-form.style.css";

export default function StoreApplicationStep2(){
    const navigate = useNavigate();
    const { user } = useAuth();
    const [alertData, setAlertData] = useState(null);
    const [locations, setLocations] = useState([]);
    const [mapOpen, setMapOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const [form, setForm] = useState({
        storeName: "",
        ownerName: user?.username || "",
        nationalId: "",
        trn: "",
        speciality: "",
        refundPolicy: ""
    });
    useEffect(() => {
        if (!user) {
            navigate("/login");
        }
    }, [user, navigate]);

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
        setLoading(true);

        if (locations.length === 0){
            setAlertData({ message: "Please add at least one location", statusCode: 400, id: Date.now() });
            setLoading(false);
            return;
        }

        try {
            const formattedLocations = locations.map(loc => ({
                latitude: loc.latitude,
                longitude: loc.longitude,
                openingTime: loc.openingTime.length === 5 ? loc.openingTime + ":00" : loc.openingTime,
                closingTime: loc.closingTime.length === 5 ? loc.closingTime + ":00" : loc.closingTime,
                fullAddress:loc.fullAddress
            }));
            await storeOwnerApplication(
                user.userId,
                form.storeName,
                form.ownerName,
                form.nationalId,
                form.trn,
                parseInt(form.speciality),
                form.refundPolicy,
                formattedLocations
            );

            setAlertData({ 
                message: "Store application submitted! Please check your email for updates.", 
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
        } finally {
            setLoading(false);
        }
    }

    return(
        <div className="store-application-page">
            {alertData && (
                <Alert statusCode={alertData.statusCode} message={alertData.message} key={alertData.id} />
            )}

            <div className="form-header">
                <img src={logo} alt="logo"/>
                <p>Fill up the Store application form to become a partner!</p><br/>
            </div>
            <form className="store-form" onSubmit={handleSubmit}>
                <style>{`
                    input::-webkit-outer-spin-button,
                    input::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                    }
                    input[type=number] {
                    -moz-appearance: textfield;
                    }
                `}</style>
                <small style={{ color: 'gray' }}>
                    Application will be sent to the review team for a manual review.<br/>
                    Until it is formally approved, Your account will not be granted the store owner permissions.<br/>
                    If it is accepted, your account creation will be finalized with full store owner permissions;
                    <br/>if it is rejected, the application will be canceled and the account only have customer permissions.
                    You will receive an email notification detailing the final decision.</small>
                    <br/>
                    <br/>
                    <br/>
                <div className="grid">
                    <div>
                        <label>* Store name</label>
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
                        <label>* Owner name</label>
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
                        <label>* Owner national ID</label>
                        <small style={{ color: 'gray' }}>14 digits, on you Egyptian national ID card.</small>
                        <input 
                            name="nationalId" 
                            placeholder="14-digit ID" 
                            onChange={updateField} 
                            required 
                            type="number" 
                            maxLength={14} 
                            minLength={14}
                            value={form.nationalId}
                        />
                    </div>
                    <div>
                        <label>* Tax Registration Number</label>
                        <small style={{ color: 'gray' }}>9 numbers, as this is the standard in Egypt.</small>
                        <input 
                            name="trn" 
                            placeholder="9-digit TRN" 
                            onChange={updateField} 
                            required 
                            type="number" 
                            maxLength={9} 
                            minLength={9}
                            value={form.trn}
                        />
                    </div>
                    <div>
                        <label>* Speciality</label>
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
                        <label>* Locations</label>
                        <small style={{ color: 'gray' }}>At least one location shall be added.</small>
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
                        <label>* Refund Policy</label>
                        <small style={{ color: 'gray' }}>It should be known that this will be visible to the customer.</small>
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

                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Application"}
                </button>
            </form>

            {mapOpen && (
                <LocationPicker
                    onSave={addLocation}
                    onClose={() => setMapOpen(false)}
                    timeFields={true}
                    autoFillAddress={true}
                />
            )}
        </div>
    );
}