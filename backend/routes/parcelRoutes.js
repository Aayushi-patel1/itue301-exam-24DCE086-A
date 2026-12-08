const express = require("express");
const router = express.Router();

const authGuard = require("../middleware/authGuard");

const {
  bookParcel,
  getMyParcels
} = require("../controllers/parcelController");

router.post("/", authGuard, bookParcel);
router.get("/my", authGuard, getMyParcels);

module.exports = router;