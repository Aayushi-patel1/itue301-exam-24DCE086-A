const mongoose = require("mongoose");

module.exports = (req, res, next) => {
  const {
    originHubId,
    destinationCity,
    weightKg,
    serviceType
  } = req.body || {};

  if (
    typeof destinationCity !== "string" ||
    destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Destination city is required"
    });
  }

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be a number between 0.1 and 30 kg"
    });
  }

  if (serviceType !== undefined && !["standard", "express"].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "Service type must be standard or express"
    });
  }

  if (!mongoose.isObjectIdOrHexString(originHubId)) {
    return res.status(400).json({
      success: false,
      message: "A valid origin hub ID is required"
    });
  }

  next();
};
