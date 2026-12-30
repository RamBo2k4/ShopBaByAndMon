import "../assets/css/productCard.css";
import imgProduct from "../assets/img/sanpham_card.jpg";
function ProductCard({
  id,
  oldPrice,
  newPrice,
  discount,
  description,
  sold,
  rating,
  options,
  image,
  age,
  category,
  onAddToCart,
  onOpenProduct,
}) {
  const product = {
    id,
    oldPrice,
    newPrice,
    discount,
    description,
    sold,
    rating,
    options,
    image,
    age,
    category,
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();
    onAddToCart?.(product);
  };

  const handleCardKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpenProduct?.(product);
    }
  };

  return (
    <div
      className="product-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpenProduct?.(product)}
      onKeyDown={handleCardKeyDown}
      aria-label={`Xem chi tiết ${description}`}
    >
      {/* IMAGE */}
      <div className="product-image">
        <img src={image || imgProduct} alt="product" />
      </div>

      {/* INFO */}
      <div className="product-info">
        {/* PRICE */}
        <div className="price-row">
          <span className="old-price">{oldPrice?.toLocaleString()} VND</span>
          <span className="discount">-{discount}%</span>
        </div>

        <div className="new-price">{newPrice?.toLocaleString()} VND</div>

        {/* DESCRIPTION */}
        <p className="description">{description}</p>

        {/* 👉 ĐỘ TUỔI */}
        {/* neu dieu kien dung thi hien gia tri sau &&*/}
        <div className="age">
          Phù hợp cho trẻ
          {age === "0-6" && " từ 0 - 6 tháng"}
          {age === "6-12" && "từ 6 - 12 tháng"}
          {age === "1-2" && " từ 1 - 2 tuổi"}
          {age === "2-6" && " từ 2 - 6 tuổi"}
          {age === "6+" && " trên 6 tuổi"}
        </div>

        {/* OPTIONS */}
        <div className="options">
          {options?.map((opt, index) => (
            <span key={index}>{opt}</span>
          ))}
        </div>

        {/* META */}
        <div className="meta">
          <div>
            {/* ⭐ RATING */}
            <div className="stars">{"⭐".repeat(rating || 0)}</div>
          </div>

          {/* SOLD */}
          <div>
            <span>Đã bán {sold?.toLocaleString()}+</span>
          </div>
        </div>
      </div>

      {/* CART BUTTON */}
      <button
        className="cart-btn"
        type="button"
        onClick={handleAddToCart}
        title="Thêm vào giỏ hàng"
      >
        <i className="fi fi-rr-shopping-cart-add"></i>
      </button>
    </div>
  );
}

export default ProductCard;
