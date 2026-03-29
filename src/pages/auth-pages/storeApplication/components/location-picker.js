import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";

function LocationMarker({ setCoords }) {

  const [position, setPosition] = useState(null);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      setCoords(e.latlng);
    }
  });

  return position ? <Marker position={position} /> : null;
}

export default function LocationPicker({ onSave, onClose }) {

  const [coords, setCoords] = useState(null);
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");

  function handleSave() {

    if (!coords) {
      alert("Please select a location on the map");
      return;
    }

    if (!openingTime || !closingTime) {
      alert("Please enter opening and closing times");
      return;
    }

    onSave({
      lat: coords.lat,
      lng: coords.lng,
      openingTime,
      closingTime
    });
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

      </div>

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