const Cart = require("../models/Cart");
const jwt = require("jsonwebtoken");
const User = require("../models/User"); // Thêm User nếu cần lấy user từ DB

// API lấy giỏ hàng
const getCart = async (req, res) => {
    try {
        const username = req.user.username;
        console.log("📦 Username:", username);

        const cartItems = await Cart.find({ username });
        console.log("🧾 Cart Items:", cartItems);

        res.json({ success: true, cart: cartItems });
    } catch (error) {
        console.error("❌ Lỗi khi lấy giỏ hàng:", error);
        res.status(500).json({ success: false, message: "Lỗi server!" });
    }
};
// Xóa sản phẩm khỏi giỏ hàng
const removeFromCart = async (req, res) => {
    const { id } = req.params; // ✅ lấy từ URL param
    try {
        await Cart.deleteOne({ _id: id, username: req.user.username  });
        res.json({ success: true, message: "Đã xóa sản phẩm khỏi giỏ hàng!" });
    } catch (error) {
        console.error("❌ Lỗi khi xóa sản phẩm:", error);
        res.status(500).json({ success: false, message: "Xóa thất bại!" });
    }
};
module.exports = {
    getCart,
    addToCart: async (req, res) => {
        const { productId, name, price, image, quantity } = req.body;
        const existingItem = await Cart.findOne({ username: req.user.username, productId });

        if (existingItem) return res.status(400).json({ success: false, message: "Sản phẩm đã có trong giỏ hàng!" });

        const newItem = new Cart({ username: req.user.username, productId, name, price, image, quantity });
        await newItem.save();
        res.status(201).json({ success: true, message: "Đã thêm sản phẩm vào giỏ hàng!" });
    },
    removeFromCart, // đã tách ra ở trên
    clearCart: async (req, res) => {
        await Cart.deleteMany({ username: req.user.username });
        res.json({ success: true, message: "Đã xóa toàn bộ giỏ hàng!" });
    }
};
