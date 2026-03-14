const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

router.post("/create-admin", adminController.createAdminAccount);

module.exports = router;
