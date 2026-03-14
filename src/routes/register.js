const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Đăng ký tài khoản
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Kiểm tra trùng tên
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Tài khoản đã tồn tại. Vui lòng chọn tên khác!"
      });
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tạo tài khoản mới
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();

    return res.json({
      success: true,
      message: "Đăng ký tài khoản thành công!"
    });
  } catch (err) {
    console.error("Lỗi đăng ký:", err);
    return res.status(500).json({
      success: false,
      message: "Lỗi server khi đăng ký. Vui lòng thử lại!"
    });
  }
});

module.exports = router;
