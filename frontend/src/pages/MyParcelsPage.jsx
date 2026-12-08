
import { useEffect, useState } from "react";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

function MyParcelsPage() {
  const { token } = useAuth();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchParcels = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/parcels/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch parcels");
      }

      setParcels(data.parcels || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParcels();
  }, [token]);

  const handleCancel = async (trackingId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/v1/parcels/${trackingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      fetchParcels();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <h2>Loading parcels...</h2>;

  return (
    <div className="page-container">
      <h1>My Parcels</h1>

      {error && <p className="error">{error}</p>}

      {parcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))
      )}
    </div>
  );
}

export default MyParcelsPage;
