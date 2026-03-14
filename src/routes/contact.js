const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contactController");

router.post("/send-mail", contactController.sendContactForm);

module.exports = router;
