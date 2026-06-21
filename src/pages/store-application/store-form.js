import { useState } from "react";
import {LocationPicker} from "./components/location-picker.js";
import logo from "../../assets/brand/logo.png";
import { useLocation, useNavigate } from "react-router-dom";
import { register, StoreOwnerApplication } from "../../setup/auth/authService.js";
import Alert from "../../common/alert/Alert.js";
import "./store-form.style.css";
export default function StoreApplicationStep2(){
    const location = useLocation();
    const step1Data = location.state;
    const navigate = useNavigate();
    const [alertData, setAlertData] = useState(null);
    const [locations, setLocations] = useState([]);
    const [form, setForm] = useState({
        storeName: step1Data?.username ?? "",
        ownerName: step1Data?.fullName ?? "",
        nationalId: "",
        TRN: "",
        speciality: "",
        refundPolicy: ""
    });
    const [mapOpen, setMapOpen] = useState(false);
    if (!step1Data) {
        navigate("/auth");
        return null;
    }

    function updateField(e){
        setForm({...form, [e.target.name]: e.target.value});
    }

    function addLocation(location) {
        setLocations(prev => [...prev, location]);
    }

    async function handleSubmit(e){
        e.preventDefault();

        if (locations.length === 0){
            setAlertData({ message: "Please add at least one location", statusCode: 400, id: Date.now() });
            return;
        }

        let registeredUser;
        try {
            registeredUser = await register(step1Data.fullName, step1Data.email, step1Data.username, step1Data.password, step1Data.role);
        } catch (error) {
            setAlertData({ message: "Error registering: " + (error.message || ""), statusCode: error.status || 500, id: Date.now() });
            return;
        }

        try {
            await StoreOwnerApplication(registeredUser.UserId, form.storeName, form.ownerName, form.nationalId, form.TRN, form.speciality, form.refundPolicy, locations);
            setAlertData({ message: "Registration successful! Please check your email to activate your account.", statusCode: 200, id: Date.now() });
        } catch (error) {
            setAlertData({ message: "Error submitting application: " + (error.message || ""), statusCode: error.status || 500, id: Date.now() });
        }
    }

    function removeLocation(index){
        setLocations(prev => prev.filter((_, i) => i !== index));
    }

    return(
        <div className="store-application-page">
            {alertData && (
                <Alert
                    statusCode={alertData.statusCode}
                    message={alertData.message}
                    key={alertData.id}
                />
            )}

            <div className="form-header">
                <img src={logo} alt="logo"/>
                <p>Fill up the Store application form to become a partner and create the account !</p>
            </div>
            <form className="store-form" onSubmit={handleSubmit}>
                <div className="grid">
                    <div>
                        <label>Store name</label>
                        <input name="storeName" placeholder="Store name" onChange={updateField} required type="text" maxLength={50} value={form.storeName}/>
                    </div>
                    <div>
                        <label>Owner name</label>
                        <input name="ownerName" placeholder="Owner name" onChange={updateField} required type="text" maxLength={50} value={form.ownerName}/>
                    </div>
                    <div>
                        <label>Owner national Id</label>
                        <input name="nationalId" placeholder="Owner national id" required type="number" length="14" onChange={updateField} value={form.nationalId}/>
                    </div>
                    <div>
                        <label>Tax Registration Number</label>
                        <input name="TRN" placeholder="Tax Registration Number" required type="number" length="9" onChange={updateField} value={form.TRN}/>
                    </div>
                    <div>
                        <label>Speciality</label>
                        <select name="speciality" value={form.speciality} onChange={updateField} required>
                            <option value="" disabled>Select speciality</option>
                            <option value={0}>New</option>
                            <option value={1}>Refurbished</option>
                            <option value={2}>Accessories</option>
                        </select>
                    </div>
                    <div>
                        <label>Location</label>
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
                                    <button onClick={() => removeLocation(index)}>Remove</button>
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
                            required
                            maxLength={500}
                            rows={4}
                        />
                    </div>
                </div>

                <button className="submit-btn">
                    Send Form
                </button>
            </form>

            {mapOpen &&
                <LocationPicker
                    onSave={addLocation}
                    onClose={() => setMapOpen(false)}
                    timeFields={true}
                />
            }
        </div>
    );
}
