const parcelEvents = require("../events/parcelEvents");

let registered = false;

const delay = (milliseconds) => new Promise((resolve) => {
  setTimeout(resolve, milliseconds);
});

module.exports = () => {
  if (registered) {
    return;
  }

  parcelEvents.on("parcel-booked", async (parcel) => {
    try {
      console.log(
        `[NOTIFY] start ${new Date().toISOString()} trackingId=${parcel.trackingId} destinationCity=${parcel.destinationCity} email=${parcel.customerEmail}`
      );
      await delay(2000);
      console.log(
        `[NOTIFY] done ${new Date().toISOString()} trackingId=${parcel.trackingId}`
      );
    } catch (error) {
      console.error("[NOTIFY] failed:", error.message);
    }
  });

  registered = true;
};
