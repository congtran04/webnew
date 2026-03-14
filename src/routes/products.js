// -----------------------------
// File: routes/products.js (full đã fix)
// -----------------------------

const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const multer = require("multer");
const path = require("path");
const authMiddleware = require("../middleware/authMiddleware");
const productController = require("../controllers/productController");

// Thiết lập multer upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/images/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// -----------------
// API PRODUCTS
// -----------------

// ✅ Lấy danh sách sản phẩm đã duyệt
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ status: "approved" });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

// ✅ Thêm sản phẩm (admin, seller)
router.post("/", authMiddleware, upload.single("image"), productController.createProduct);

// ✅ Lấy danh sản phẩm chờ duyệt
router.get("/pending", authMiddleware, async (req, res) => {
  try {
    const { role, username } = req.user;

    let query = { status: "pending" };
    if (role === "seller") {
      query.addedBy = username;
    } else if (!['admin', 'manager'].includes(role)) {
      return res.status(403).json({ success: false, message: "Bạn không có quyền truy cập" });
    }

    const pendingProducts = await Product.find(query);
    res.json(pendingProducts);
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm pending:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ✅ Phê duyệt sản phẩm
router.put("/:id/approve", authMiddleware, async (req, res) => {
  try {
    if (!['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Không đủ quyền phê duyệt" });
    }
    await Product.findByIdAndUpdate(req.params.id, { status: "approved" });
    res.json({ success: true, message: "Phê duyệt thành công" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ✅ Từ chối sản phẩm
router.put("/:id/reject", authMiddleware, async (req, res) => {
  try {
    if (!['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Không đủ quyền từ chối" });
    }
    await Product.findByIdAndUpdate(req.params.id, { status: "rejected" });
    res.json({ success: true, message: "Đã từ chối sản phẩm" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ✅ Xóa sản phẩm
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Xóa sản phẩm thành công" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ✅ Cập nhật sản phẩm
router.put("/:id", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { name, price, description } = req.body;
    let updateData = { name, price, description };

    if (req.file) {
      updateData.image = "/images/" + req.file.filename;
    }

    await Product.findByIdAndUpdate(req.params.id, updateData);
    res.json({ success: true, message: "Cập nhật sản phẩm thành công" });
  } catch (error) {
    console.error("Lỗi cập nhật sản phẩm:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
});

// ✅ Các API bổ sung
router.get("/sales", productController.getSalesData);
router.get("/:id", productController.getProductById);
router.post("/:id/rate", productController.rateProduct);

module.exports = router;
