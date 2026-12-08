const mongoose = require("mongoose");
const Hub = require("../models/Hub");

const invalidId = (res) => res.status(400).json({
  success: false,
  message: "Invalid hub ID"
});

exports.createHub = async (req, res) => {
  const { name, city, pincode } = req.body || {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof city !== "string" ||
    !city.trim() ||
    typeof pincode !== "string" ||
    !pincode.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, city and pincode are required"
    });
  }

  const hub = await Hub.create({
    name: name.trim(),
    city: city.trim(),
    pincode: pincode.trim()
  });

  res.status(201).json({
    success: true,
    message: "Hub created successfully",
    hub
  });
};

exports.getHubs = async (req, res) => {
  const hubs = await Hub.find({ isOperational: true });
  res.json({ success: true, hubs });
};

exports.toggleHubOperational = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return invalidId(res);
  }

  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({
      success: false,
      message: "Hub not found"
    });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  res.json({
    success: true,
    message: "Hub operational status updated successfully",
    hub
  });
};
