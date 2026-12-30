import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import "../assets/css/ProductList.css";
import AgeFilterBar from "./AgeFilterBar";
import ProductGrid from "./ProductGrid";
import { getCollectionConfig, matchesAgeFilter } from "../utils/collectionConfig";
import useProducts from "../hooks/useProducts";

function ProductList({ onAddToCart, onOpenProduct }) {
  const { type } = useParams();
  const [activeAge, setActiveAge] = useState("all");
  const { products, loading, error } = useProducts();

  const currentCollection = getCollectionConfig(type);

  const collectionProducts = useMemo(
    () => currentCollection.filter(products),
    [currentCollection, products]
  );

  const filteredProducts = useMemo(
    () => collectionProducts.filter((product) => matchesAgeFilter(product.age, activeAge)),
    [activeAge, collectionProducts]
  );

  return (
    <main className="product-list">
      {loading && <p>Đang tải sản phẩm...</p>}
      {error && <p role="alert">{error}</p>}
      <div className="product-list-header">
        <h2>{currentCollection.title}</h2>
        <p>{filteredProducts.length} sản phẩm</p>
      </div>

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
