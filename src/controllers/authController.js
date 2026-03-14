const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = {
  login: async (req, res) => {
    const { username, password } = req.body;

    try {
      const user = await User.findOne({ username });
      if (!user) {
        return res.status(400).json({ success: false, message: "Tài khoản không tồn tại!" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Sai mật khẩu!" });
      }

      const token = jwt.sign(
        {
          id: user._id,
          username: user.username,
          role: user.role
        },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "1h" }
      );

      user.sessionToken = token;
      await user.save();

      res.json({
        success: true,
        message: "Đăng nhập thành công!",
        token,
        username: user.username,
        role: user.role
      });
    } catch (error) {
      console.error("❌ Lỗi đăng nhập:", error);
      res.status(500).json({ success: false, message: "Lỗi server!" });
    }
  },

  register: async (req, res) => {
    const { username, email, password } = req.body;

    try {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ success: false, message: "Tên đăng nhập đã tồn tại!" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new User({
        username,
        email,
        password: hashedPassword,
        role: "user"
      });

      await newUser.save();

      res.json({ success: true, message: "Đăng ký thành công!" });
    } catch (error) {
      console.error("❌ Lỗi đăng ký:", error);
      res.status(500).json({ success: false, message: "Lỗi server!" });
    }
  },

  logout: async (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(400).json({ message: "Thiếu token!" });

    try {
      await User.updateOne({ sessionToken: token }, { $unset: { sessionToken: "" } });
      res.json({ success: true, message: "Đăng xuất thành công!" });
    } catch (err) {
      console.error("Lỗi đăng xuất:", err);
      res.status(500).json({ message: "Lỗi server khi đăng xuất!" });
    }
  },

  getToken: async (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.json({ success: false, message: "Không tìm thấy token!" });
    }
    try {
      jwt.verify(token, process.env.JWT_SECRET_KEY);
      res.json({ success: true, token });
    } catch (error) {
      return res.json({ success: false, message: "Token không hợp lệ!" });
    }
  },

  // ✅ Reset mật khẩu (thêm mới)
  resetPassword: async (req, res) => {
    const { username, email, newPassword } = req.body;

    try {
      const user = await User.findOne({ username, email });
      if (!user) {
        return res.status(404).json({ success: false, message: "Tài khoản hoặc email không đúng!" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      await user.save();

      res.json({ success: true, message: "Mật khẩu đã được cập nhật!" });
    } catch (err) {
      console.error("❌ Lỗi reset mật khẩu:", err);
      res.status(500).json({ success: false, message: "Lỗi server!" });
    }
  }
};
