const express = require("express");
const router = express.Router();
const {
    getCart,
    addToCart,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");
const authMiddleware = require("../middleware/authMiddleware");

// Áp dụng middleware
router.get("/", authMiddleware, getCart);
router.post("/add", authMiddleware, addToCart);
router.delete("/remove/:id", authMiddleware, removeFromCart); 
router.delete("/clear", authMiddleware, clearCart);

module.exports = router;
