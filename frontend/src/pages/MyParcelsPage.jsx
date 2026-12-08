
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";
import API_URL from "../services/api";

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) throw new Error();

        const data = await response.json();
        setParcels(data.parcels || []);
      } catch {
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token]);

  const filteredParcels =
    filter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === filter);

  const cancelParcel = async (trackingId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${trackingId}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Cancellation failed");

      const updatedParcel = data.parcel || data.updatedParcel;
      if (updatedParcel) {
        setParcels((previous) =>
          previous.map((parcel) =>
            parcel.trackingId === trackingId ? updatedParcel : parcel
          )
        );
      } else {
        setParcels((previous) =>
          previous.map((parcel) =>
            parcel.trackingId === trackingId
              ? { ...parcel, status: "cancelled" }
              : parcel
          )
        );
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Loading your parcels...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>My Parcels</h2>

      <label htmlFor="statusFilter">Filter by status: </label>
      <select
        id="statusFilter"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        {["All", "booked", "in-transit", "out-for-delivery", "delivered", "cancelled"].map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>

      {filteredParcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id || parcel.trackingId}
            parcel={parcel}
            onCancel={() => cancelParcel(parcel.trackingId)}
          />
        ))
      )}
    </div>
  );
}
