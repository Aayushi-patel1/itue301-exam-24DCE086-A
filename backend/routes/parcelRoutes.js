const express = require("express");
const router = express.Router();

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  getAllParcels,
  updateParcelStatus
} = require("../controllers/parcelController");

router.post("/", authGuard, bookParcel);

router.get("/my", authGuard, getMyParcels);

router.patch(
  "/:trackingId/cancel",
  authGuard,
  cancelParcel
);

router.get(
  "/",
  authGuard,
  authorize("agent", "admin"),
  getAllParcels
);

router.patch(
  "/:trackingId/status",
  authGuard,
  authorize("agent", "admin"),
  updateParcelStatus
);

module.exports = router;