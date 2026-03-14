// routes/sales.js
const express = require("express");
const router = express.Router();
const saleController = require("../controllers/saleController");

router.get("/by-date", saleController.getSalesByDate);
router.get("/by-date-detail", saleController.getSalesByDateDetail);

module.exports = router;
