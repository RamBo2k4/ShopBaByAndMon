// components/ProductGrid.jsx
import ProductCard from "./ProductCard";

function ProductGrid({ products, onAddToCart, onOpenProduct }) {
  if (products.length === 0) {
    return (
      <div className="product-grid-empty">
        <p>Không tìm thấy sản phẩm</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          {...product}
          onAddToCart={onAddToCart}
          onOpenProduct={onOpenProduct}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
