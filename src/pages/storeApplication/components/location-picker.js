import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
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
export function LocationPicker({ onSave, onClose,timeFields }) {

  const [coords, setCoords] = useState(null);
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [address, setAddress] = useState("");
  function handleSave() {

    if (!coords) {
      alert("Please select a location on the map");
      return;
    }
    if (!address.trim()) {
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