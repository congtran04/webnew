const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const authMiddleware = require("../middleware/authMiddleware");
const userController = require("../controllers/userController"); // nếu chưa có thì thêm dòng này luôn

router.put("/update", authMiddleware, userController.upload.single("avatar"), userController.updateProfile);
// Lấy tất cả tài khoản, trừ admin
router.get("/", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách tài khoản." });
  }
});
// ✅ Lấy thông tin người dùng đang đăng nhập
router.get("/profile", authMiddleware, userController.getProfile);

// ✅ Cập nhật thông tin người dùng đang đăng nhập
router.put("/profile", authMiddleware, userController.updateProfile);

// Xoá tài khoản
router.delete("/:id", async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// ✅ Lấy thông tin người dùng hiện tại
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ success: false, message: "Không thể lấy thông tin tài khoản." });
  }
});

// ✅ Cập nhật thông tin người dùng
router.put("/update-profile", authMiddleware, async (req, res) => {
  try {
    const { name, phone, address, password } = req.body;
    const update = {};
    if (name) update.username = name;
    if (phone) update.phone = phone;
    if (address) update.address = address;
    if (password) update.password = await bcrypt.hash(password, 10);

    const updatedUser = await User.findByIdAndUpdate(req.user.id, update, { new: true });
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error("Lỗi cập nhật hồ sơ:", err);
    res.status(500).json({ success: false, message: "Cập nhật thất bại." });
  }
});

module.exports = router;
