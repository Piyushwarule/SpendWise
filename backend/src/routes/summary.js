const express = require("express");
const router = express.Router();
const summaryController = require("../controllers/summaryController");
const authenticateWithJwt = require("../middleware/authenticateWithJwt");

router.get("/", authenticateWithJwt, summaryController.getMonthlySummary);

module.exports = router;