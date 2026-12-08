const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const cache = require("../utils/cache");
const parcelEvents = require("../utils/parcelEvents");

exports.bookParcel = async (req, res) => {
  try {
    const {
      originHubId,
      destinationCity,
      weightKg,
      serviceType
    } = req.body;

    if (!originHubId || !destinationCity || !weightKg || !serviceType) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (!["standard", "express"].includes(serviceType)) {
      return res.status(400).json({
        message: "Invalid service type"
      });
    }

    if (!Number.isFinite(Number(weightKg)) || Number(weightKg) <= 0) {
      return res.status(400).json({
        message: "Weight must be greater than zero"
      });
    }

    const hub = await Hub.findOne({
      _id: originHubId,
      isOperational: true
    });

    if (!hub) {
      return res.status(400).json({
        message: "Invalid or non-operational origin hub"
      });
    }

    const baseCharge = 50 + 20 * Number(weightKg);

    const charge = Math.round(
      serviceType === "express"
        ? baseCharge * 1.5
        : baseCharge
    );

    const trackingId =
      "SP" + Date.now() + Math.floor(Math.random() * 1000);

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg: Number(weightKg),
      serviceType,
      charge
    });

    cache.flushAll();

    parcelEvents.emit("parcelBooked", parcel);

    res.status(201).json({
      message: "Parcel booked successfully",
      parcel
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyParcels = async (req, res) => {
  try {
    const key = `myParcels_${req.user.id}`;

    let parcels = cache.get(key);

    if (!parcels) {
      parcels = await Parcel.find({
        customerId: req.user.id
      }).sort({ createdAt: -1 });

      cache.set(key, parcels);
    }

    res.json({ parcels });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelParcel = async (req, res) => {
  try {
    const parcel = await Parcel.findOne({
      trackingId: req.params.trackingId,
      customerId: req.user.id
    });

    if (!parcel) {
      return res.status(404).json({
        message: "Parcel not found"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        message: "Only booked parcels can be cancelled"
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    cache.flushAll();

    res.json({
      message: "Parcel cancelled successfully",
      parcel
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllParcels = async (req, res) => {
  try {
    const key = "allParcels";

    let parcels = cache.get(key);

    if (!parcels) {
      parcels = await Parcel.find()
        .populate("customerId", "name email phone")
        .populate("originHubId", "name city pincode")
        .sort({ createdAt: -1 });

      cache.set(key, parcels);
    }

    res.json({ parcels });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateParcelStatus = async (req, res) => {
  try {
    const allowedStatuses = [
      "booked",
      "in-transit",
      "out-for-delivery",
      "delivered",
      "cancelled"
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid parcel status"
      });
    }

    const parcel = await Parcel.findOne({
      trackingId: req.params.trackingId
    });

    if (!parcel) {
      return res.status(404).json({
        message: "Parcel not found"
      });
    }

    parcel.status = status;
    await parcel.save();

    cache.flushAll();

    res.json({
      message: "Parcel status updated successfully",
      parcel
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};