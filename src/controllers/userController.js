// controllers/userController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");

// Cấu hình lưu ảnh avatar
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/images/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
exports.upload = multer({ storage });

// Lấy thông tin người dùng
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy thông tin người dùng." });
  }
};

// Cập nhật thông tin người dùng
exports.updateProfile = async (req, res) => {
  try {
    const { username, phone, address, password } = req.body;
    const updateData = { username, phone, address };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      updateData.avatar = "/images/" + req.file.filename;
    }

    const updated = await User.findByIdAndUpdate(req.user.id, updateData, { new: true });
    res.json({ success: true, message: "Cập nhật thành công!", avatar: updated.avatar });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi cập nhật thông tin." });
  }
};

