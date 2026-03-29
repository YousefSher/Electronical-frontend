import { useState } from "react";
import LocationPicker from "./components/location-picker";
import logo from "../assets/brand/logo.png";
import { useLocation } from "react-router-dom";
export default function StoreApplicationStep2(){

    const location = useLocation();
    const step1Data = location.state;
    const [locations,setLocations] = useState([]);
    const [form,setForm] = useState({
        storeName:"",
        ownerName:"",
        nationalId:"",
        TRN:null,
        speciality:null,
        refundPolicy:"",
    });
    const [mapOpen,setMapOpen] = useState(false);
    function updateField(e){
        setForm({...form,[e.target.name]:e.target.value});
    }
    function addLocation(location) {
        setLocations(prev => [...prev, location]);
    }
    async function handleSubmit(e){
        e.preventDefault();
        try {
            if(locations.length === 0){
                throw new Error("Please add at least one location");
            }
            const data = await register(step1Data.fullName,step1Data.email,step1Data.username,step1Data.password,step1Data.role);
            await StoreOwnerApplication(data.UserId, form.storeName, form.ownerName, form.nationalId, form.TRN, form.speciality, form.refundPolicy, locations);
        } catch (error) {
            alert("Error submitting store application:", error);
        }
    }
    function removeLocation(id){
        setForm(prev => ({ ...prev, locations: prev.locations.filter(loc => loc.id !== id)}));
    }

    return(
        <div className="store-application-page">
            <div className="form-header">
                <img src={logo} alt="logo"/>
                <p>Fill up the Store application form to become a partner and create the account !</p>
            </div>
            <form className="store-form" onSubmit={handleSubmit}>
                <div className="grid">
                    <div>
                        <label>Store name</label>
                        <input name="storeName" placeholder="Store name" onChange={updateField} required type="text" maxLength={50}/>
                    </div>
                    <div>
                        <label>Owner name</label>
                        <input name="ownerName" placeholder="Owner name" onChange={updateField} required type="text" maxLength={50}/>
                    </div>
                    <div>
                        <label>Owner national Id</label>
                        <input name="nationalId" placeholder="Owner national id" required type="number" length="14" onChange={updateField}/>
                    </div>
                    <div>
                        <label>Tax Registration Number</label>
                        <input name="TRN" placeholder="Tax Registration Number" required type="number" length="9" onChange={updateField}/>
                    </div>
                    <div>
                        <label>Speciality</label>
                        <select name="speciality" defaultValue={"Select speciality"} onChange={updateField}  required>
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
                            onClick={()=>setMapOpen(true)}
                        >
                            Add Location
                        </button>
                        <div className="location-list">
                            {locations.map((loc,index)=>(
                            <div key={index} className="location-card">

                                <p>
                                {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                                </p>

                                <p>
                                {loc.openingTime} - {loc.closingTime}
                                </p>

                                <button onClick={()=>removeLocation(index)}>
                                Remove
                                </button>

                            </div>
                            ))}
                        </div>
                    </div>
                </div>
                <button className="submit-btn">
                    Send Form
                </button>

            </form>

            {mapOpen &&
                <LocationPicker
                onSave={addLocation}
                onClose={()=>setShowMap(false)}
                />
            }

        </div>
    );
}