const express = require("express");
const router = express.Router();
const axios = require("axios");
const crypto = require("crypto");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const mongoose = require("mongoose");
const Sale = require("../models/Sale"); // 👈 thêm dòng này


router.post("/momo-payment", async (req, res) => {
    try {
        console.log("📌 Dữ liệu nhận từ frontend:", req.body); // Debug dữ liệu từ client

        const { amount, username } = req.body;
        if (!amount || isNaN(amount) || parseInt(amount) <= 0) {
            console.log("❌ Lỗi: Số tiền không hợp lệ:", amount);
            return res.status(400).json({ success: false, message: "Số tiền không hợp lệ!" });
        }        

        const partnerCode = "MOMO";
        const accessKey = "F8BBA842ECF85"; // Key sandbox test của MoMo
        const secretKey = "K951B6PE1waDMi640xX08PD3vg6EkVlz";
        const requestId = partnerCode + new Date().getTime();
        const orderId = requestId;
        const orderInfo = "Thanh toán giỏ hàng";
        const redirectUrl = "http://localhost:5000/payment-success.html";
        const ipnUrl = "https://vast-smoothly-skink.ngrok-free.app/api/payment/ipn";
        const requestType = "captureWallet";
        const extraData = username || "";

        // Tạo chữ ký bảo mật (signature)
        const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;
        const signature = crypto.createHmac("sha256", secretKey).update(rawSignature).digest("hex");

        // Tạo object gửi đến MoMo
        const momoData = {
            partnerCode,
            accessKey,
            requestId,
            amount,
            orderId,
            orderInfo,
            redirectUrl,
            ipnUrl,
            requestType,
            extraData,
            signature
        };

        console.log("📌 Dữ liệu gửi đến MoMo:", momoData); // Debug dữ liệu gửi đi

        // Gửi request đến API MoMo
        const momoResponse = await axios.post("https://test-payment.momo.vn/v2/gateway/api/create", momoData);

        if (!momoResponse.data || !momoResponse.data.payUrl) {
            console.log("❌ Lỗi từ MoMo:", momoResponse.data);
            return res.status(500).json({ success: false, message: "MoMo không trả về URL thanh toán!" });
        }
        
        console.log("📌 URL thanh toán từ MoMo:", momoResponse.data.payUrl);
        res.json({ success: true, payUrl: momoResponse.data.payUrl });        
    } catch (error) {
        console.error("❌ Lỗi khi gọi API MoMo:", error.response ? error.response.data : error);
        res.status(500).json({ message: "Lỗi thanh toán MoMo" });
    }
});
router.post("/ipn", async (req, res) => {
  try {
    const data = req.body;
    console.log("📩 IPN từ MoMo:", data);

    if (data.resultCode === 0) {
      const username = data.extraData;
      if (!username) return res.status(400).json({ message: "Không có username!" });

      const cartItems = await Cart.find({ username });
      if (!cartItems || cartItems.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy giỏ hàng" });
      }

      for (let item of cartItems) {
        try {
          if (mongoose.Types.ObjectId.isValid(item.productId)) {
            await Product.findByIdAndUpdate(item.productId, {
              $inc: { soldCount: item.quantity || 1 }
            });
            console.log(`✅ Đã cập nhật soldCount cho ${item.productId}`);
          } else {
            console.warn(`⚠️ productId không hợp lệ: ${item.productId}`);
          }
        } catch (e) {
          console.warn("❌ Không cập nhật được soldCount cho:", item.productId, e.message);
        }
      }
      try {
        const result = await Sale.insertMany(
          cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity || 1,
            date: new Date(),
            seller: item.username
          }))
        );
        console.log("✅ Đã ghi lịch sử bán:", result);
      } catch (e) {
        console.error("❌ Lỗi khi ghi Sale:", e.message);
      }      
      
      await Cart.deleteMany({ username });
      console.log("🧹 Đã xoá toàn bộ giỏ hàng sau thanh toán");

      return res.status(200).json({ message: "✅ Đã cập nhật soldCount và xoá giỏ hàng!" });
    } else {
      return res.status(400).json({ message: "❌ Thanh toán thất bại từ phía MoMo" });
    }

  } catch (err) {
    console.error("❌ Lỗi xử lý IPN:", err);
    res.status(500).json({ message: "Lỗi xử lý IPN từ MoMo" });
  }
});

// ✅ DÒNG KẾT THÚC file
module.exports = router;
