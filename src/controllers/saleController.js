    // controllers/saleController.js
    const Sale = require("../models/Sale");
    const Product = require("../models/Product");
    exports.getSalesByDate = async (req, res) => {
    try {
        const stats = await Sale.aggregate([
        {
            $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            totalSold: { $sum: "$quantity" }
            }
        },
        { $sort: { _id: 1 } } // sắp xếp theo ngày
        ]);

        res.json(stats.map(s => ({ date: s._id, totalSold: s.totalSold })));
    } catch (err) {
        console.error("Lỗi lấy thống kê theo ngày:", err);
        res.status(500).json({ message: "Lỗi server" });
    }
    };
    
    exports.getSalesByDateDetail = async (req, res) => {
      try {
        const sales = await Sale.find().populate("productId", "price");
    
        const grouped = {};
    
        for (let sale of sales) {
          const date = new Date(sale.date).toISOString().split("T")[0];
          const quantity = sale.quantity || 1;
          const price = sale.productId?.price || 0;
    
          if (!grouped[date]) {
            grouped[date] = { totalSold: 0, totalRevenue: 0 };
          }
    
          grouped[date].totalSold += quantity;
          grouped[date].totalRevenue += quantity * price;
        }
    
        const result = Object.keys(grouped).map(date => ({
          date,
          totalSold: grouped[date].totalSold,
          totalRevenue: grouped[date].totalRevenue
        }));
    
        res.json(result);
      } catch (err) {
        console.error("❌ Lỗi thống kê chi tiết:", err);
        res.status(500).json({ message: "Lỗi server" });
      }
    };
    