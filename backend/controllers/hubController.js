const Hub = require("../models/Hub");

exports.createHub = async (req, res) => {
  try {
    const { name, city, pincode } = req.body;

    if (!name || !city || !pincode) {
      return res.status(400).json({
        message: "Name, city and pincode are required"
      });
    }

    const hub = await Hub.create({ name, city, pincode });

    res.status(201).json({
      message: "Hub created successfully",
      hub
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getHubs = async (req, res) => {
  try {
    const hubs = await Hub.find({ isOperational: true });
    res.json({ hubs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};