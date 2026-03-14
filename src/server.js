const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();
console.log("MONGO_URI:", process.env.MONGO_URI);
console.log("MOMO_ACCESS_KEY:", process.env.MOMO_ACCESS_KEY);
console.log("MOMO_SECRET_KEY:", process.env.MOMO_SECRET_KEY);
console.log("MOMO_ENDPOINT:", process.env.MOMO_ENDPOINT);
console.log("MOMO_RETURN_URL:", process.env.MOMO_RETURN_URL);
console.log("MOMO_NOTIFY_URL:", process.env.MOMO_NOTIFY_URL);

const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");




const app = express();
const PORT = 5000;

// Middleware
// Trong server.js
app.use(cors({
    origin: "http://localhost:5000",
    credentials: true
  }));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Kết nối MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("✅ Kết nối MongoDB thành công!"))
    .catch(err => console.error("❌ Lỗi kết nối MongoDB:", err));
    console.log(process.env.MONGO_URI);

// Import routes
const authRoutes = require("./routes/auth");
const cartRoutes = require("./routes/cart");
const adminRoutes = require("./routes/admin");
const paymentRoutes = require("./routes/payment");
const productRoutes = require("./routes/products");
const userRoutes = require("./routes/users");
const contactRoute = require("./routes/contact");

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes); 
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api", contactRoute);
app.use("/api/sales", require("./routes/sales"));

// Khởi động server
app.listen(PORT, () => {
    console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
});
