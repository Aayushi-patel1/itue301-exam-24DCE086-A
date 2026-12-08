const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const cache = require("../utils/cache");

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
    !/^\d{6}$/.test(pincode.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, city, and a 6-digit pincode are required"
    });
  }

  const hub = await Hub.create({
    name: name.trim(),
    city: city.trim(),
    pincode: pincode.trim()
  });
  cache.del("hubs:all");

  res.status(201).json({
    success: true,
    message: "Hub created successfully",
    hub
  });
};

exports.getHubs = async (req, res) => {
  let hubs = cache.get("hubs:all");

  if (hubs) {
    res.set("X-Cache", "HIT");
    return res.json({ success: true, hubs });
  }

  hubs = await Hub.find({ isOperational: true });
  cache.set("hubs:all", hubs);
  res.set("X-Cache", "MISS");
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
  cache.del("hubs:all");

  res.json({
    success: true,
    message: "Hub operational status updated successfully",
    hub
  });
};
