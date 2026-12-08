const express = require("express");
const router = express.Router();

const { createHub, getHubs } = require("../controllers/hubController");

router.post("/", createHub);
router.get("/", getHubs);

module.exports = router;