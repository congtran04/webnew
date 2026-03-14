const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  description: String,
  accountUsername: String,   // Tài khoản đăng nhập
  accountPassword: String,
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  }, 
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },    
  soldCount: {
    type: Number,
    default: 0
  },  
  addedBy: String // lưu username người thêm sản phẩm
});

module.exports = mongoose.model("Product", productSchema);
