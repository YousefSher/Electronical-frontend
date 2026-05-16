import { getProfileValues,updateProfile } from "./profileApi/profileService.js";
import {LocationPicker} from "../storeApplication/components/location-picker.js";
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import { useParams } from "react-router-dom";
import { useState } from "react";
import "./profile.style.css";
export default function CustomerProfilePage() {
    const { user,accessToken } = useAuth();
    const { userId } = useParams();
    const isOwner = user?.userId === Number(userId);
    const [editMode, setEditMode] = useState(false);
    const [mapOpen,setMapOpen] = useState(false);
    const values = getProfileValues(userId,accessToken);
    const prevLocations = values.addresses || [];
    const [form, setForm] = useState({
        fullName:values.profileInfo?.fullName || "N/A",
        email:values.profileInfo?.email || "N/A",
        username:values.profileInfo?.username || "N/A",
        phone:values.phoneNumber || "N/A",
        creationDate:values.profileInfo?.creationDate || "N/A",
        locations:values.addresses || [],
        defaultLocationId:values.addresses.find(addr => addr.isDefault)?.id  || null
    });
    function handleChange(e){
        const {name,value} = e.target;
        setForm(prev => ({ ...prev, [name]:value}));
    }
    function removeLocation(id){
        if(id === form.defaultLocationId){
            alert("Default location cannot be removed");
            return;
        }
        setForm(prev => ({ ...prev, locations: prev.locations.filter(loc => loc.id !== id)}));
    }
    async function handleEdit(){
        if(!editMode){
            setEditMode(true);
            return;
        }
        await updateProfile(form,prevLocations,accessToken);
        setEditMode(false);
    }
    function addLocation(location){
        setForm(prev => ({
            ...prev,
            locations:[...prev.locations, location]
        }));
    }
    return (
        <div>
            <label htmlFor="fullName">Full Name</label>
            <input name="fullName" value={form.fullName} onChange={handleChange} disabled={!editMode} required type="text"/>
            <label htmlFor="email">Email</label>
            <input name="email" value={form.email} onChange={handleChange} disabled={!editMode} type="email" required />
            <label htmlFor="username">Username</label>
            <input name="username" value={form.username} onChange={handleChange} disabled={!editMode} required type="text" />
            <label htmlFor="phone">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} disabled={!editMode} required type="number" />
            <label htmlFor="creationDate">Creation Date</label>
            <input name="creationDate" value={form.creationDate} onChange={handleChange} disabled={!editMode} required type="date" />
            <label htmlFor="defaultLocationId">Default Location</label>
            <div>
                <label>Location</label>
                <button type="button" className="location-btn" onClick={()=>setMapOpen(true)}>Add Location</button>
                <div className="location-list">
                    {form.locations.map((loc,index)=>(
                    <div key={index} className="location-card">
                        <p>
                        {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                        </p>
                        <p>
                        {loc.openingTime} - {loc.closingTime}
                        </p>
                        <button onClick={()=>removeLocation(index)}>Remove</button>
                    </div>
                    ))}
                </div>
                {mapOpen && <LocationPicker onSave={addLocation} onClose={()=>setMapOpen(false)}/>}
            </div>
            <div className="profile-actions">
                {isOwner && (
                <>
                    <button onClick={setMapOpen(true)}>Add location</button>
                    <button>Show marketplace orders</button>
                    <button>Show orders</button>
                    <button>Change password</button>
                    <button onClick={handleEdit}>{editMode ? "Save" : "Edit"}</button>
                </>
                )}
            </div>
        </div>
    );
}