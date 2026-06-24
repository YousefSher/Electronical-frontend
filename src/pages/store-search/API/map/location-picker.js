import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./location-picker.style.css";
import markerIcon from "../../../../assets/svg/leaflet-marker.png";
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
export function LocationPicker({ onSave, onClose }) {
  const [coords, setCoords] = useState(null);
  function handleSave() {
    if (!coords) {
      alert("Please select a location on the map");
      return;
    }
    onSave({
      latitude: Number(coords.lat),
      longitude: Number(coords.lng)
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
      <div className="map-actions">
        <button onClick={handleSave}>
          Pick Location
        </button>
        <button onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}