const jwt = require("jsonwebtoken");

// Thứ tự cấp bậc dùng để phân quyền
const roleHierarchy = {
  user: 1,
  seller: 2,
  manager: 3,
  admin: 4
};

// Middleware xác thực token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  console.log("📥 Nhận token:", token); // 🟡 THÊM
  if (!token) {
    console.log("❌ Thiếu token!");
    return res.status(401).json({ success: false, message: "Thiếu token, chưa đăng nhập!" });
  }

  jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      console.error("❌ Token không hợp lệ:", err); // 🟡 THÊM
      return res.status(403).json({ success: false, message: "Token không hợp lệ!" });
    }

    console.log("✅ Token hợp lệ:", decoded); // 🟡 THÊM
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role
    };
    next();
  });
};


// Hàm hỗ trợ: Kiểm tra người đang login có quyền cao hơn người cần thao tác
authMiddleware.hasHigherRole = (actorRole, targetRole) => {
  return roleHierarchy[actorRole] > roleHierarchy[targetRole];
};

module.exports = authMiddleware;
