import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./location-picker.style.css";
import markerIcon from "../../../assets/svg/leaflet-marker.png";
function LocationMarker({ setCoords }) {

  const [position, setPosition] = useState(null);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      setCoords(e.latlng);
    }
  });

  return position ? <Marker position={position} icon={customIcon} /> : null;
}
const customIcon = L.icon({
  iconUrl: markerIcon,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
export function LocationPicker({ onSave, onClose,timeFields, autoFillAddress = false }) {

  const [coords, setCoords] = useState(null);
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [address, setAddress] = useState("");
  
  // Auto-fill address from coordinates when coords change
  useEffect(() => {
    if (coords && autoFillAddress) {
      // Use reverse geocoding to get address from lat/lon
      // Using OpenStreetMap Nominatim API
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`)
        .then(res => res.json())
        .then(data => {
          if (data.display_name) {
            setAddress(data.display_name);
          }
        })
        .catch(err => {
          console.error("Failed to reverse geocode:", err);
        });
    }
  }, [coords, autoFillAddress]);

  function handleSave() {

    if (!coords) {
      alert("Please select a location on the map");
      return;
    }
    if (!address.trim() && !autoFillAddress) {
      alert("Please enter an address");
      return;
    }

    if ((!openingTime || !closingTime) && timeFields) {
      alert("Please enter opening and closing times");
      return;
    }

    onSave({
      fullAddress: address.trim(),
      latitude: Number(coords.lat),
      longitude: Number(coords.lng),
      openingTime,
      closingTime
    });
    onClose();
  }

  return (

    <div className="map-modal">

      <MapContainer
        center={[30.0444, 31.2357]}
        zoom={12}
        style={{ height: "400px", width: "100%" }}
      >

        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <LocationMarker setCoords={setCoords} />

      </MapContainer>
      <input
          required
          type="text"
          value={address}
          placeholder="Full Address, must be between 10 and 250 characters"
          onChange={(e)=>setAddress(e.target.value)}
          style={{ marginTop: "10px", padding: "4px", width: "80%" }}
          minLength={10}
          maxLength={250}
        />
        {timeFields && (  
      <div className="location-time-form">

        <label>Opening Time</label>
        <input
          required
          type="time"
          value={openingTime}
          onChange={(e)=>setOpeningTime(e.target.value)}
        />

        <label>Closing Time</label>
        <input
          required
          type="time"
          value={closingTime}
          onChange={(e)=>setClosingTime(e.target.value)}
        />

      </div>)}

      <div className="map-actions">

        <button onClick={handleSave}>
          Save Location
        </button>

        <button onClick={onClose}>
          Cancel
        </button>

      </div>

    </div>
  );
}