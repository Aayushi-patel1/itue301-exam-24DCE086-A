const Hub = require("../models/Hub");

const initialHubs = [
  { name: "SwiftParcel Central", city: "Mumbai", pincode: "400001", isOperational: true },
  { name: "SwiftParcel North", city: "Delhi", pincode: "110001", isOperational: true },
  { name: "SwiftParcel West", city: "Pune", pincode: "411001", isOperational: false }
];

module.exports = async () => {
  await Hub.bulkWrite(
    initialHubs.map((hub) => ({
      updateOne: {
        filter: { name: hub.name, city: hub.city },
        update: { $setOnInsert: hub },
        upsert: true
      }
    }))
  );
};
