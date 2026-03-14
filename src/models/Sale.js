// models/Sale.js
const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantity: { type: Number, default: 1 },
  date: { type: Date, default: Date.now },
  seller: { type: String }, // nếu muốn biết người bán
});

module.exports = mongoose.model("Sale", saleSchema);
