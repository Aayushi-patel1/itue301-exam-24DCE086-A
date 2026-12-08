const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
const hubRoutes = require("./routes/hubRoutes");
app.use("/api/v1/hubs", hubRoutes);
const authRoutes = require("./routes/authRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

app.get("/", (req, res) => {
  res.json({ message: "SwiftParcel Backend is running" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/parcels", parcelRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server error:", error.message);
  }
}

startServer();