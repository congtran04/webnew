const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema({
    username: String,
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    price: Number,
    image: String,
    quantity: Number
});

module.exports = mongoose.model("Cart", CartSchema);
