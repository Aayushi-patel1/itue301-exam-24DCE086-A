const EventEmitter = require("events");

const parcelEvents = new EventEmitter();

parcelEvents.on("parcelBooked", (parcel) => {
  setImmediate(async () => {
    try {
      console.log(
        `Background task: Parcel ${parcel.trackingId} booking processed`
      );
    } catch (error) {
      console.error("Background task failed:", error.message);
    }
  });
});

module.exports = parcelEvents;