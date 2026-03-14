console.log("✅ File momo-client.js đã được tải!");

async function loadCart() {
    const username = localStorage.getItem("username");
    const token = localStorage.getItem("token");
    if (!username || !token) {
        alert("Bạn chưa đăng nhập!");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/api/cart", {
            method: "GET",
            credentials: "include",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message || "Lỗi khi lấy giỏ hàng!");
            return;
        }

        const cart = data.cart;
        const cartBody = document.getElementById("cart-body");
        const totalPriceEl = document.getElementById("total-price");

        cartBody.innerHTML = "";
        let total = 0;
        let displayedProducts = new Set();

        cart.forEach(item => {
            if (!displayedProducts.has(item.productId)) {
                displayedProducts.add(item.productId);
                total += item.price;

                cartBody.innerHTML += `
                    <tr data-id="${item._id}">
                        <td>
                            <img src="${item.image}" alt="${item.name}" width="50" class="mr-2">
                            ${item.name}
                        </td>
                        <td class="price">${formatCurrency(item.price)}</td>
                        <td>
                            <button class="btn btn-danger btn-sm remove-item">Xóa</button>
                        </td>
                    </tr>
                `;
            }
        });

        totalPriceEl.textContent = formatCurrency(total);

        document.querySelectorAll(".remove-item").forEach(button => {
            button.addEventListener("click", function() {
                const row = this.closest("tr");
                if (row && row.hasAttribute("data-id")) {
                    const id = row.getAttribute("data-id");
                    removeItem(id);
                } else {
                    console.error("Không tìm thấy ID sản phẩm!");
                }
            });
        });

    } catch (err) {
        console.error("Lỗi load giỏ hàng:", err);
    }
}

// ✅ Xóa 1 sản phẩm theo MongoDB _id
async function removeItem(id) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`http://localhost:5000/api/cart/remove/${id}`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (data.success) {
            alert("🗑️ Đã xóa sản phẩm khỏi giỏ hàng.");
            loadCart();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error("❌ Lỗi khi xóa sản phẩm:", error);
    }
}

// ✅ Xóa toàn bộ giỏ hàng
async function clearCart() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch("http://localhost:5000/api/cart/clear", {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (data.success) {
            alert("🧹 Đã xóa toàn bộ giỏ hàng!");
            loadCart();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error("❌ Lỗi khi xóa giỏ hàng:", error);
    }
}

// Hàm định dạng tiền VND
function formatCurrency(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " VNĐ";
}

// ✅ Gửi thanh toán MoMo
document.addEventListener("DOMContentLoaded", function () {
    const payBtn = document.getElementById("momo-pay");
    if (!payBtn) {
        console.error("Không tìm thấy nút momo-pay!");
        return;
    }

    payBtn.addEventListener("click", async function (e) {
        e.preventDefault();

        const totalPriceEl = document.getElementById("total-price");
        const amount = parseInt(totalPriceEl.textContent.replace(/\D/g, ""), 10);

        if (!amount || amount <= 0) {
            alert("Giỏ hàng trống, không thể thanh toán!");
            return;
        }

        try {
            const username = localStorage.getItem("username");
if (!username) {
    alert("Không xác định được người dùng!");
    return;
}

const response = await fetch("http://localhost:5000/api/payment/momo-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ amount, username }) // ✅ gửi thêm username
});

            const data = await response.json();

            if (data.payUrl) {
                window.location.href = data.payUrl;
            } else {
                alert("Lỗi khi tạo thanh toán: " + (data.message || "Không có payUrl"));
            }
        } catch (error) {
            console.error("❌ Lỗi khi gọi API thanh toán MoMo:", error);
            alert("Thanh toán thất bại!");
        }
    });
});

// ✅ Gọi loadCart khi trang tải
document.addEventListener("DOMContentLoaded", loadCart);
document.getElementById("clear-cart").addEventListener("click", clearCart);
