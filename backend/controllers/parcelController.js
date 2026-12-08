const mongoose = require("mongoose");
const crypto = require("crypto");
const Parcel = require("../models/Parcel");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const cache = require("../utils/cache");
const parcelEvents = require("../events/parcelEvents");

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

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  error.isOperational = true;
  return error;
};

exports.bookParcel = async (req, res) => {
  const {
    originHubId,
    destinationCity,
    weightKg,
    serviceType = "standard"
  } = req.body;

  const hub = await Hub.findOne({
    _id: originHubId,
    isOperational: true
  });

  if (!hub) {
    throw badRequest("Invalid or non-operational origin hub");
  }

  const baseCharge = 50 + 20 * weightKg;
  const charge = Math.round(
    serviceType === "express" ? baseCharge * 1.5 : baseCharge
  );
  const trackingId = `SP${Date.now()}${crypto.randomInt(100000, 1000000)}`;

  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge
  });

  const customer = await Customer.findById(req.user.id).select("email");
  cache.flushAll();
  parcelEvents.emit("parcel-booked", {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email
  });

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
    })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city")
      .lean();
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
    throw badRequest("Only booked parcels can be cancelled");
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
      .sort({ createdAt: -1 })
      .lean();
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
  const nextStatus = statuses[currentStatusIndex + 1];
  if (
    currentStatusIndex < 0 ||
    !nextStatus ||
    (req.body && req.body.status !== undefined && req.body.status !== nextStatus)
  ) {
    throw badRequest("Parcel status must advance to the next valid status");
  }

  parcel.status = nextStatus;
  await parcel.save();
  cache.flushAll();

  res.json({
    success: true,
    message: "Parcel status updated successfully",
    parcel
  });
};
