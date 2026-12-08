const express = require("express");
const router = express.Router();

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  getAllParcels,
  updateParcelStatus
} = require("../controllers/parcelController");

router.post("/", authGuard, authorize("customer"), validateParcel, bookParcel);

router.get("/my", authGuard, authorize("customer"), getMyParcels);

router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  cancelParcel
);

router.get(
  "/",
  authGuard,
  authorize("agent", "admin"),
  getAllParcels
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  updateParcelStatus
);

module.exports = router;