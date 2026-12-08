
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function BookParcelPage() {
  const { token } = useAuth();

  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Derived value: calculated during every render
  const estimate = Math.round(
    (50 + 20 * Number(weightKg || 0)) *
    (serviceType === "express" ? 1.5 : 1)
  );

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/parcels",
        {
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
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage(`Parcel booked successfully! Tracking ID: ${data.parcel.trackingId}`);

      setOriginHubId("");
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1>Book a Parcel</h1>

      <form onSubmit={handleBooking}>
        <input
          type="text"
          placeholder="Origin Hub ID"
          value={originHubId}
          onChange={(e) => setOriginHubId(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Destination City"
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Weight in KG"
          min="0.1"
          max="100"
          step="0.1"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required
        />

        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <h3>Estimated charge: ₹{estimate}</h3>

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Book Parcel"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default BookParcelPage;
