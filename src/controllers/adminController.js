const User = require("../models/User");
const bcrypt = require("bcryptjs");
const authMiddleware = require("../middleware/authMiddleware");

// Tạo tài khoản admin mặc định (chạy một lần nếu cần)
exports.createAdminAccount = async (req, res) => {
  const existingAdmin = await User.findOne({ username: "admin" });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("123456", 10);
    const admin = new User({
      username: "admin",
      email: "admin@example.com",
      password: hashedPassword,
      role: "admin"
    });
    await admin.save();
    return res.json({ success: true, message: "Tài khoản admin đã được tạo!" });
  }
  return res.json({ success: false, message: "Admin đã tồn tại." });
};

// Lấy danh sách tài khoản (trừ admin)
exports.getAllAccounts = async (req, res) => {
  try {
    const accounts = await User.find({ role: { $ne: "admin" } }).select("-password");
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách tài khoản." });
  }
};

// Cập nhật thông tin tài khoản
exports.updateAccount = async (req, res) => {
  const { id } = req.params;
  const { username, email, password } = req.body;

  const updatedFields = {};
  if (username) updatedFields.username = username;
  if (email) updatedFields.email = email;
  if (password && password.trim() !== "") {
    updatedFields.password = await bcrypt.hash(password, 10);
  }

  try {
    const targetUser = await User.findById(id);
    if (!targetUser) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng!" });

    if (!authMiddleware.hasHigherRole(req.user.role, targetUser.role)) {
      return res.status(403).json({ message: "Bạn không có quyền sửa tài khoản này!" });
    }

    await User.findByIdAndUpdate(id, updatedFields, { new: true, runValidators: true });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Chi tiết lỗi cập nhật:", err);
    res.status(500).json({ success: false, message: err.message || "Lỗi server khi cập nhật tài khoản." });
  }
};

// Xoá tài khoản
exports.deleteAccount = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: "Không tìm thấy người dùng!" });

    if (!authMiddleware.hasHigherRole(req.user.role, targetUser.role)) {
      return res.status(403).json({ message: "Bạn không có quyền xoá tài khoản này!" });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, message: "Xoá thất bại" });
  }
};

// Phân cấp (update role)
exports.updateRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    const targetUser = await User.findById(id);
    if (!targetUser) return res.status(404).json({ message: "Người dùng không tồn tại" });

    // ✅ Bảo vệ quyền phân cấp
    if (!authMiddleware.hasHigherRole(req.user.role, targetUser.role)) {
      return res.status(403).json({ message: "Bạn không có quyền phân cấp cho người này!" });
    }

    targetUser.role = role;
    await targetUser.save();
    res.json({ success: true, message: "Phân cấp thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Phân cấp thất bại" });
  }
};
