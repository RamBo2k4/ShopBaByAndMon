import { useEffect, useState } from "react";
import { fetchProducts } from "../utils/productApi";

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((requestError) => {
        if (!active) return;
        console.error("Lỗi tải sản phẩm từ MongoDB:", requestError);
        setError(requestError.message || "Không thể tải danh sách sản phẩm.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error };
}
