const sendMail = require("../utils/sendMail");

exports.sendContactForm = async (req, res) => {
  const { name, email, tel, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: "Vui lòng điền đầy đủ thông tin" });
  }

  try {
    await sendMail({
      from: `"Khách liên hệ" <${email}>`,
      to: "congtranvan04@gmail.com",
      subject: "📝 Form liên hệ từ khách hàng",
      html: `
        <h3>Thông tin liên hệ</h3>
        <p><strong>Tên:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Số điện thoại:</strong> ${tel}</p>
        <p><strong>Nội dung:</strong><br>${message}</p>
      `
    });

    res.json({ success: true, message: "✅ Gửi thành công!" });
  } catch (err) {
    console.error("❌ Gửi thất bại:", err);
    res.status(500).json({ success: false, message: "Lỗi gửi mail" });
  }
};
