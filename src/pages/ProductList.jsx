// components/ProductList.jsx
import { useState } from "react";

import "../assets/css/ProductList.css";
import AgeFilterBar from "../components/AgeFilterBar";
import ProductGrid from "../components/ProductGrid";
import useProducts from "../hooks/useProducts";

//nhận category từ App
function ProductList({ category, onAddToCart, onOpenProduct }) {
  const [activeAge, setActiveAge] = useState("all");
  const { products, loading, error } = useProducts();

  //lọc theo category (giữ nguyên logic cũ của bạn)
  const categoryFiltered =
    category === "all"
      ? products
      : products.filter((p) => p.category === category);

  //  lọc theo độ tuổi trên danh sách đã lọc category
  const filteredProducts =
    activeAge === "all"
      ? categoryFiltered
      : categoryFiltered.filter((p) => p.age === activeAge);

  return (
    <main className="product-list">
      {loading && <p>Đang tải sản phẩm...</p>}
      {error && <p role="alert">{error}</p>}
      <AgeFilterBar activeAge={activeAge} setActiveAge={setActiveAge} />

      <ProductGrid
        products={filteredProducts}
        onAddToCart={onAddToCart}
        onOpenProduct={onOpenProduct}
      />
    </main>
  );
}

export default ProductList;
