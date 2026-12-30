import { useState } from "react";
import "../assets/css/header.css";
import bannerImg from "../assets/img/banner.jpg";
import logoImg from "../assets/img/logo_new.png";

function Header({
  onOpenLogin,
  onLogout,
  user,
  onNavigate,
  theme,
  onThemeChange,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="header-wrapper">
      <div className="top-banner">
        <a href="#">
          <img src={bannerImg} alt="banner" />
        </a>
      </div>

      <div className="main-header">
        <div className="logo" onClick={() => onNavigate('chu')} style={{cursor: 'pointer'}}>
          <img src={logoImg} alt="logo" />
        </div>

        <div className="header-actions">
          <button className="btn-home" onClick={() => onNavigate('chu')}>
            <span className="icon">
              <i className="fi fi-rs-house-chimney"></i>
            </span>
            <span>Trang chủ</span>
          </button>
        </div>

        <div className="search-box">
          <input type="text" placeholder="Bạn muốn tìm gì?" />
        </div>

        <div className="header-actions">
          <button onClick={() => onNavigate("cart")}>
            <span className="icon">
              <i className="fi fi-rr-shopping-cart"></i>
            </span>
            <span>Giỏ hàng</span>
          </button>

          <button onClick={() => onNavigate('thongbao')}>
            <span className="icon">🔔</span>
            <span>Thông báo</span>
          </button>

          <div className="settings-control">
            <button
              type="button"
              aria-expanded={settingsOpen}
              aria-haspopup="dialog"
              onClick={() => setSettingsOpen((open) => !open)}
            >
              <span className="icon">⚙️</span>
              <span>Cài đặt</span>
            </button>
            {settingsOpen && (
              <div className="settings-menu" role="dialog" aria-label="Cài đặt giao diện">
                <p>Chế độ giao diện</p>
                <button
                  type="button"
                  className={theme === "light" ? "selected" : ""}
                  aria-pressed={theme === "light"}
                  onClick={() => onThemeChange("light")}
                >
                  ☀️ Sáng
                </button>
                <button
                  type="button"
                  className={theme === "dark" ? "selected" : ""}
                  aria-pressed={theme === "dark"}
                  onClick={() => onThemeChange("dark")}
                >
                  🌙 Tối
                </button>
              </div>
            )}
          </div>

          <div className="profile-control">
            <button
              type="button"
              aria-expanded={profileOpen}
              aria-haspopup={user ? "dialog" : undefined}
              onClick={() => {
                if (!user) {
                  onOpenLogin();
                  return;
                }
                setProfileOpen((open) => !open);
              }}
            >
              <span className="icon">👤</span>
              <span>{user ? user.fullName || user.name : "Đăng nhập"}</span>
            </button>
            {user && profileOpen && (
              <div
                className="profile-menu"
                role="dialog"
                aria-label="Thông tin người dùng"
              >
                <h3>Thông tin tài khoản</h3>
                <p>
                  <span>Họ tên</span>
                  <strong>{user.fullName || user.name || "Chưa cập nhật"}</strong>
                </p>
                <p>
                  <span>Số điện thoại</span>
                  <strong>{user.phone || "Chưa cập nhật"}</strong>
                </p>
                <button
                  type="button"
                  className="profile-logout"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
