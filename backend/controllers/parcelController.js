const Parcel = require("../models/Parcel");

exports.bookParcel = async (req, res) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId || !destinationCity || !weightKg || !serviceType) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const baseCharge = 50 + 20 * Number(weightKg);
    const charge = Math.round(
      serviceType === "express" ? baseCharge * 1.5 : baseCharge
    );

    const trackingId = "SP" + Date.now();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge
    });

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
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 });

    res.json({ parcels });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};