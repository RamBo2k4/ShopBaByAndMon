import "../assets/css/productDetail.css";
import fallbackImage from "../assets/img/sanpham_card.jpg";

const formatPrice = (price) =>
  `${Number(price || 0).toLocaleString("vi-VN")} VND`;

const ageLabels = {
  "0-6": "0 - 6 tháng",
  "6-12": "6 - 12 tháng",
  "1-2": "1 - 2 tuổi",
  "2-6": "2 - 6 tuổi",
  "6+": "trên 6 tuổi",
};

function ProductDetail({ product, onBack, onAddToCart }) {
  if (!product) {
    return (
      <div className="product-detail-content">
        <p>Không tìm thấy thông tin sản phẩm.</p>
        <button type="button" className="detail-back-button" onClick={onBack}>
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="product-detail-layout">
      <div className="product-detail-content">
        <button type="button" className="detail-back-button" onClick={onBack}>
          ← Quay lại
        </button>
        <div className="breadcrumb">
          {product.categoryLabel || product.category || "Sản phẩm"} &gt; Chi tiết sản phẩm
        </div>

        <div className="product-top">
          <div className="product-image-box">
            <img
              src={product.image || fallbackImage}
              alt={product.description || "Sản phẩm"}
              className="main-product-image"
            />
          </div>

          <div className="product-info-box">
            {product.oldPrice > product.newPrice && (
              <p className="product-old-price">
                Giá cũ: {formatPrice(product.oldPrice)}
              </p>
            )}
            <h1 className="product-price">{formatPrice(product.newPrice)}</h1>
            <h2 className="product-title">{product.description}</h2>
            {typeof product.sold === "number" && (
              <p className="sold-count">
                Đã bán {product.sold.toLocaleString("vi-VN")}
              </p>
            )}

            <div className="product-detail-facts">
              <p>
                <strong>Danh mục:</strong>{" "}
                {product.categoryLabel || product.category || "Chưa cập nhật"}
              </p>
              {product.age && (
                <p>
                  <strong>Độ tuổi phù hợp:</strong>{" "}
                  {ageLabels[product.age] || product.age}
                </p>
              )}
              {typeof product.rating === "number" && (
                <p>
                  <strong>Đánh giá:</strong> {"⭐".repeat(product.rating)}
                </p>
              )}
              {typeof product.discount === "number" && product.discount > 0 && (
                <p>
                  <strong>Ưu đãi:</strong> Giảm {product.discount}%
                </p>
              )}
            </div>

            <button
              type="button"
              className="add-cart-btn"
              onClick={() => onAddToCart(product)}
            >
              Thêm vào giỏ hàng
            </button>
          </div>
        </div>

        <div className="product-bottom">
          <div className="detail-info-box">
            <h3>Thông tin sản phẩm</h3>
            <div className="detail-content">
              <p>{product.description}</p>
              <p>Mã sản phẩm: {product.id}</p>
              <p>
                Danh mục: {product.categoryLabel || product.category || "Chưa cập nhật"}
              </p>
            </div>
          </div>

          <div className="policy-box">
            <p>Thông tin sản phẩm chính xác theo mô tả</p>
            <p>Hỗ trợ khách hàng khi đặt hàng</p>
            <p>Liên hệ cửa hàng để được tư vấn</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
