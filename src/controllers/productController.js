const Product = require("../models/Product");

// ✅ Lấy danh sách sản phẩm đã được duyệt
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ approved: true });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách sản phẩm" });
  }
};

// ✅ Tạo sản phẩm mới
exports.createProduct = async (req, res) => {
  try {
    const { name, price, description, accountUsername, accountPassword } = req.body;
    const role = req.user?.role || "user";
    const username = req.user?.username || "unknown";

    let image = "";
    if (req.file) {
      image = "/images/" + req.file.filename;
    } else if (req.body.image) {
      image = req.body.image;
    }

    const status = role === "seller" ? "pending" : "approved"; // ✅ Xác định status theo role

    const newProduct = new Product({
      name,
      price,
      image,
      description,
      accountUsername,
      accountPassword,
      status,
      addedBy: username
    });

    await newProduct.save();
    res.json({ success: true, product: newProduct });
  } catch (error) {
    console.error("❌ Lỗi khi thêm sản phẩm:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};


// ✅ Cập nhật sản phẩm
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, image, description } = req.body;

  try {
    await Product.findByIdAndUpdate(id, { name, price, image, description });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi khi cập nhật sản phẩm" });
  }
};

// ✅ Xoá sản phẩm
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    await Product.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi khi xoá sản phẩm" });
  }
};

// ✅ Lấy sản phẩm chờ duyệt (chỉ admin/manager)
exports.getPendingProducts = async (req, res) => {
  try {
    const products = await Product.find({ approved: false });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy sản phẩm chờ duyệt" });
  }
};

// ✅ Phê duyệt sản phẩm
exports.approveProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.findByIdAndUpdate(id, { approved: true });
    res.json({ success: true, message: "Sản phẩm đã được duyệt" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Lỗi khi duyệt sản phẩm" });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    res.json(product);
  } catch (error) {
    console.error("Lỗi getProductById:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
exports.rateProduct = async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;

  const product = await Product.findById(id);
  if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

  const currentCount = product.rating.count || 0;
  const currentAvg = product.rating.average || 0;

  const newAvg = ((currentAvg * currentCount) + rating) / (currentCount + 1);

  product.rating.average = newAvg;
  product.rating.count = currentCount + 1;
  await product.save();

  res.json({ average: product.rating.average, count: product.rating.count });
};

exports.getSalesData = async (req, res) => {
  try {
    // Sửa điều kiện từ 'approved: true' thành 'status: "approved"'
    const products = await Product.find({ status: "approved" }); 
    const result = products.map(p => ({
      name: p.name,
      soldCount: p.soldCount || 0
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};
