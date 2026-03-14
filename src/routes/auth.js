const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const cartController = require("../controllers/cartController");
const userController = require("../controllers/adminController");
const authController = require("../controllers/authController");

console.log("✅ authController:", authController); // 👈 thêm dòng này
// 🔐 Auth
router.post("/login", authController.login);
router.post("/register", authController.register);
router.get("/getToken", authController.getToken);

// 🔐 Các route dưới đây cần người dùng đã đăng nhập
router.get("/accounts", authMiddleware, userController.getAllAccounts);
router.put("/accounts/:id", authMiddleware, userController.updateAccount);
router.delete("/accounts/:id", authMiddleware, userController.deleteAccount);
router.put("/accounts/:id/role", authMiddleware, userController.updateRole);
router.post("/reset-password", authController.resetPassword);


module.exports = router;
