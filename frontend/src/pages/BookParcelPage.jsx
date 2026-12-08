
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import API_URL from "../services/api";

export default function BookParcelPage() {
  const { token } = useAuth();

  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [trackingId, setTrackingId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTrackingId("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Parcel booking failed");
      }

      setTrackingId(data.parcel.trackingId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Book a Parcel</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Origin Hub ID"
          value={originHubId}
          onChange={(e) => setOriginHubId(e.target.value)}
          required
        />

        <input
          placeholder="Destination City"
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Weight in KG"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          min="0.1"
          step="0.1"
          required
        />

        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Book Parcel"}
        </button>
      </form>

      {trackingId && <p>Booking successful! Tracking ID: {trackingId}</p>}
      {error && <p>{error}</p>}
    </div>
  );
}
