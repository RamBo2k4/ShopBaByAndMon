import { useEffect, useState } from "react";
import "../assets/css/notification.css";
import { apiUrl } from "../utils/api";

function Notification({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);
  const [readOrderIds, setReadOrderIds] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const phone = user?.phone;

  useEffect(() => {
    if (!phone) {
      setNotifications([]);
      setIsLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    fetch(apiUrl(`/orders/${encodeURIComponent(phone)}`), {
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể tải thông báo.");
        }

        const orders = result.orders.map((order) => {
          const id = String(order._id);
          const statusMessage =
            order.status === "pending"
              ? "Đơn hàng đang chờ cửa hàng xác nhận."
              : `Trạng thái đơn hàng: ${order.status}.`;

          return {
            id,
            title: `Đơn hàng #${id} đã được đặt`,
            desc: statusMessage,
            time: new Date(order.createdAt).toLocaleString("vi-VN"),
            details: order,
          };
        });
        setNotifications(orders);
        setSelectedNotificationId(null);
        setReadOrderIds(new Set());
      })
      .catch((fetchError) => {
        if (fetchError.name === "AbortError") return;
        console.error("Lỗi tải thông báo đơn hàng:", fetchError);
        setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [phone]);

  const toggleNotification = (item) => {
    setSelectedNotificationId((selectedId) =>
      selectedId === item.id ? null : item.id
    );
    setReadOrderIds((currentIds) => new Set(currentIds).add(item.id));
  };

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("vi-VN")} VND`;

  return (
    <div className="noti-container">
      <div className="tabs">
        <h3>Thông báo đơn hàng</h3>
      </div>

      <div className="noti-list">
        {!phone ? (
          <p className="noti-empty">Đăng nhập để xem thông báo đơn hàng.</p>
        ) : isLoading ? (
          <p className="noti-empty">Đang tải thông báo...</p>
        ) : error ? (
          <p className="noti-empty" role="alert">{error}</p>
        ) : notifications.length === 0 ? (
          <p className="noti-empty">Chưa có thông báo đơn hàng.</p>
        ) : (
          notifications.map((item) => {
            const isSelected = selectedNotificationId === item.id;
            const isRead = readOrderIds.has(item.id);
            const details = item.details;

            return (
              <div className="noti-entry" key={item.id}>
                <button
                  type="button"
                  className={`noti-item ${isRead ? "read" : "unread"}`}
                  aria-expanded={isSelected}
                  onClick={() => toggleNotification(item)}
                >
                  <div className="noti-left-group">
                    <div className="icon-circle">🛒</div>
                    <div className="content">
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                      <span className="time">{item.time}</span>
                    </div>
                  </div>
                  <span className="noti-expand-icon">
                    {isSelected ? "Thu gọn" : "Chi tiết"}
                  </span>
                  {!isRead && <span className="blue-status-dot" />}
                </button>

                {isSelected && (
                  <div className="noti-order-details">
                    <h4>Chi tiết đơn hàng</h4>
                    <p>
                      <strong>Người đặt:</strong> {details.customer.fullName} -{" "}
                      {details.customer.phone}
                    </p>
                    <p>
                      <strong>Người nhận:</strong>{" "}
                      {details.shippingAddress.fullName} -{" "}
                      {details.shippingAddress.phone}
                    </p>
                    <p>
                      <strong>Địa chỉ:</strong>{" "}
                      {details.shippingAddress.address},{" "}
                      {details.shippingAddress.city}
                    </p>
                    <div className="noti-order-products">
                      <strong>Sản phẩm</strong>
                      {details.items.map((orderItem, index) => (
                        <p key={`${orderItem.productId}-${index}`}>
                          {orderItem.name} × {orderItem.quantity} —{" "}
                          {formatPrice(orderItem.price * orderItem.quantity)}
                        </p>
                      ))}
                    </div>
                    <p>
                      <strong>Tạm tính:</strong>{" "}
                      {formatPrice(details.subtotal)}
                    </p>
                    <p>
                      <strong>Giảm giá:</strong>{" "}
                      {formatPrice(details.discount)}
                    </p>
                    {details.voucherCode && (
                      <p>
                        <strong>Mã giảm giá:</strong> {details.voucherCode}
                      </p>
                    )}
                    <p className="noti-order-total">
                      <strong>Tổng tiền:</strong> {formatPrice(details.total)}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Notification;
