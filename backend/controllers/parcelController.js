const mongoose = require("mongoose");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const cache = require("../utils/cache");
const parcelEvents = require("../utils/parcelEvents");

const statuses = [
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered"
];

const invalidId = (res) => res.status(400).json({
  success: false,
  message: "Invalid parcel ID"
});

const conflict = (message) => {
  const error = new Error(message);
  error.statusCode = 409;
  error.isOperational = true;
  return error;
};

exports.bookParcel = async (req, res) => {
  const {
    originHubId,
    destinationCity,
    weightKg,
    serviceType
  } = req.body;

  const hub = await Hub.findOne({
    _id: originHubId,
    isOperational: true
  });

  if (!hub) {
    const error = new Error("Invalid or non-operational origin hub");
    error.statusCode = 400;
    error.isOperational = true;
    throw error;
  }

  const baseCharge = 50 + 20 * weightKg;
  const charge = Math.round(
    serviceType === "express" ? baseCharge * 1.5 : baseCharge
  );
  const trackingId =
    "SP" + Date.now() + Math.floor(Math.random() * 1000);

  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge
  });

  cache.flushAll();
  parcelEvents.emit("parcelBooked", parcel);

  res.status(201).json({
    success: true,
    message: "Parcel booked successfully",
    parcel
  });
};

exports.getMyParcels = async (req, res) => {
  const key = `myParcels_${req.user.id}`;
  let parcels = cache.get(key);

  if (!parcels) {
    parcels = await Parcel.find({
      customerId: req.user.id
    }).sort({ createdAt: -1 });
    cache.set(key, parcels);
  }

  res.json({ success: true, parcels });
};

exports.cancelParcel = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return invalidId(res);
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: "Parcel not found"
    });
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "You can only cancel your own parcels"
    });
  }

  if (parcel.status !== "booked") {
    throw conflict("Only booked parcels can be cancelled");
  }

  parcel.status = "cancelled";
  await parcel.save();
  cache.flushAll();

  res.json({
    success: true,
    message: "Parcel cancelled successfully",
    parcel
  });
};

exports.getAllParcels = async (req, res) => {
  const key = "allParcels";
  let parcels = cache.get(key);

  if (!parcels) {
    parcels = await Parcel.find()
      .populate("customerId", "name email phone role")
      .populate("originHubId", "name city pincode")
      .sort({ createdAt: -1 });
    cache.set(key, parcels);
  }

  res.json({ success: true, parcels });
};

exports.updateParcelStatus = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return invalidId(res);
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: "Parcel not found"
    });
  }

  const currentStatusIndex = statuses.indexOf(parcel.status);
  if (currentStatusIndex < 0 || currentStatusIndex === statuses.length - 1) {
    throw conflict("Parcel cannot move to another status");
  }

  parcel.status = statuses[currentStatusIndex + 1];
  await parcel.save();
  cache.flushAll();

  res.json({
    success: true,
    message: "Parcel status updated successfully",
    parcel
  });
};
