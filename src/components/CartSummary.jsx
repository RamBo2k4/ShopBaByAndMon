import React from 'react';

const CartSummary = ({
  subtotal,
  discount,
  total,
  onCheckout,
  checkoutErrors,
  checkoutMessage,
  isSubmitting,
}) => {
  const formatPrice = (price) => {
    return price.toLocaleString('vi-VN') + ' VND';
  };

  return (
    <div className="cart-summary">
      <h3>Đơn hàng</h3>
      
      <div className="summary-row">
        <span>Tạm tính:</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      
      <div className="summary-row">
        <span>Giảm giá:</span>
        <span className="discount">-{formatPrice(discount)}</span>
      </div>
      
      <div className="summary-row total">
        <span>Tổng tiền:</span>
        <span>{formatPrice(total)}</span>
      </div>
      
      {checkoutErrors.length > 0 && (
        <ul className="checkout-errors" role="alert">
          {checkoutErrors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      {checkoutMessage && (
        <p className="checkout-message" role="status">
          {checkoutMessage}
        </p>
      )}
      <button
        className="checkout-btn"
        type="button"
        onClick={onCheckout}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Đang xử lý..." : "Thanh toán"}
      </button>
    </div>
  );
};

export default CartSummary;