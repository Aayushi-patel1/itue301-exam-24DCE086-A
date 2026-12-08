const express = require("express");
const router = express.Router();

const { createHub, getHubs, toggleHubOperational } = require("../controllers/hubController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

router.post("/", createHub);
router.get("/", getHubs);
router.patch("/:id", authGuard, authorize("agent"), toggleHubOperational);

module.exports = router;