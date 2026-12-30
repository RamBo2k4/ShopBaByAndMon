import { useEffect, useState } from "react";

import "./App.css";
import Header from "./components/header";
import MenuMain from "./components/MenuMain";
import Footer from "./components/Footer";
import Sale from "./pages/sale";
import Chinhsach from "./pages/chinhsach";
import FAQ from "./pages/FAQ";
import Cart from "./pages/Cart";
import ProductList from "./pages/ProductList";
import LoginModal from "./components/LoginModal";
import Notification from "./components/Notification";
import Home from "./components/Home";
import ProductDetail from "./pages/ProductDetail";
import "./assets/css/theme.css";
import { apiUrl } from "./utils/api";

function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("light");
  const [pendingCartProduct, setPendingCartProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState("sale");
  const [previousPage, setPreviousPage] = useState("sale");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartSaveError, setCartSaveError] = useState("");

  useEffect(() => {
    if (!user?.phone || !cartLoaded) return;

    const controller = new AbortController();
    fetch(apiUrl(`/cart/${encodeURIComponent(user.phone)}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cartItems }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Không thể lưu giỏ hàng.");
        }
        setCartSaveError("");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        console.error("Lỗi lưu giỏ hàng:", error);
        setCartSaveError("Không thể lưu giỏ hàng vào máy chủ.");
      });

    return () => controller.abort();
  }, [cartItems, cartLoaded, user]);

  const addProductToCart = (product) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentItems,
        {
          id: product.id,
          name: product.description,
          brand: product.category,
          price: product.newPrice,
          quantity: 1,
          image: product.image,
        },
      ];
    });

    setCurrentPage("cart");
  };

  const handleAddToCart = (product) => {
    if (!user) {
      setPendingCartProduct(product);
      setIsLoginOpen(true);
      return;
    }

    addProductToCart(product);
  };

  const handleOpenProduct = (product) => {
    setSelectedProduct(product);
    setPreviousPage(previewCategory ? "productlist" : currentPage);
    if (previewCategory) setSelectedCategory(previewCategory);
    setPreviewCategory(null);
    setCurrentPage("productdetail");
  };

  const handleBackFromProduct = () => {
    setCurrentPage(previousPage);
  };

  const handleOpenLogin = () => {
    setIsLoginOpen(true);
  };

  const handleCloseLogin = () => {
    setIsLoginOpen(false);
    setPendingCartProduct(null);
  };

  const handleLogin = async (userData) => {
    const account = {
      fullName: userData.fullName || userData.name || "",
      phone: userData.phone,
    };

    const response = await fetch(
      apiUrl(`/cart/${encodeURIComponent(account.phone)}`)
    );
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.items)) {
      throw new Error(result.message || "Không thể tải giỏ hàng.");
    }

    setUser(account);
    setCartItems(result.items);
    setCartLoaded(true);
    if (pendingCartProduct) {
      addProductToCart(pendingCartProduct);
      setPendingCartProduct(null);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCartItems([]);
    setCartLoaded(false);
    setCartSaveError("");
  };
  const [selectedCategory, setSelectedCategory] = useState("all");

  // thêm state hover tạm
  const [previewCategory, setPreviewCategory] = useState(null);

  const renderPage = () => {
    // nếu đang hover menu thì hiện ProductList tạm
    if (previewCategory) {
      return (
        <ProductList
          category={previewCategory}
          onAddToCart={handleAddToCart}
          onOpenProduct={handleOpenProduct}
        />
      );
    }

    switch (currentPage) {
      case "thongbao":
        return <Notification user={user} />;

      case "cart":
        return (
          <Cart
            items={cartItems}
            setItems={setCartItems}
            user={user}
            cartSaveError={cartSaveError}
          />
        );

      case "productlist":
        return (
          <ProductList
            category={selectedCategory}
            onAddToCart={handleAddToCart}
            onOpenProduct={handleOpenProduct}
          />
        );

      case "productdetail":
        return (
          <ProductDetail
            product={selectedProduct}
            onBack={handleBackFromProduct}
            onAddToCart={handleAddToCart}
          />
        );

      case "faq":
        return <FAQ />;

      case "chinhsach":
        return <Chinhsach />;

      case "chu":
        return <Home onOpenProduct={handleOpenProduct} />;

      case "sale":
        return <Sale />;

      default:
        return <Sale />;
    }
  };

  return (
    <div className="app" data-theme={theme}>
      <Header
        onOpenLogin={handleOpenLogin}
        user={user}
        onNavigate={setCurrentPage}
        onLogout={handleLogout}
        theme={theme}
        onThemeChange={setTheme}
      />

      <div className="layout">
        <MenuMain
          onNavigate={setCurrentPage}
          onSelectCategory={setSelectedCategory}
          onPreviewCategory={setPreviewCategory}
        />

        <div className="content">{renderPage()}</div>
      </div>

      <Footer onNavigate={setCurrentPage} />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={handleCloseLogin}
        onLogin={handleLogin}
      />
    </div>
  );
}

export default App;
