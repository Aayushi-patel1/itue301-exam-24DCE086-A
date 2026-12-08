
const statusColors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "grey"
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return (
    <div className="parcel-card">
      <h3>Tracking ID: {trackingId}</h3>

      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Service: {serviceType}</p>
      <p>Charge: ₹{charge}</p>

      {serviceType === "express" && (
        <span className="express">EXPRESS</span>
      )}

      <p>
        Status:{" "}
        <span
          className="status-badge"
          style={{
            backgroundColor: statusColors[status] || "grey"
          }}
        >
          {status}
        </span>
      </p>

      {status === "booked" && (
        <button onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
