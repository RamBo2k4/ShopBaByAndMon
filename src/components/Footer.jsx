import IconGrid from "./IconGrid";
import momoImg from "../assets/img/momo.png";
import vietcombankImg from "../assets/img/vietcombank.jpg";
import agribankImg from "../assets/img/Agribank.png";
import vnpayImg from "../assets/img/vnpay.png";
import jcbImg from "../assets/img/jcb.png";
import zalopayImg from "../assets/img/zalopay.png";
import techcombankImg from "../assets/img/tec.png";
import bidvImg from "../assets/img/bi.png";
import grapImg from "../assets/img/grap.png";
import beImg from "../assets/img/be.jpg";
import shopeImg from "../assets/img/shope.png";
import qrImg from "../assets/img/QR.png";
import appImg from "../assets/img/app.png";
import googlePlayImg from "../assets/img/ggl.png";

function Footer({ onNavigate }) {

  const colStyle = {
    flex: "1 1 300px",
    padding: "20px",
    color: "white",
    boxSizing: "border-box",
    textAlign: "left",
    borderRight: "2px solid white"
  };

  const linkStyle = {
    cursor: "pointer",
    display: "block",
    marginBottom: "4px",
    textDecoration: "underline"
  };

  const ListPay = [
    { src: momoImg, link: "https://demo-momo.com" },
    { src: vietcombankImg, link: "https://demo-vietcombank.com" },
    { src: agribankImg, link: "https://demo-agribank.com" },
    { src: vnpayImg, link: "https://demo-vnpay.com" },
    { src: jcbImg, link: "https://demo-jcb.com" },
    { src: zalopayImg, link: "https://demo-zalopay.com" },
    { src: techcombankImg, link: "https://demo-techcombank.com" },
    { src: bidvImg, link: "https://demo-bidv.com" }
  ];
  const Listlogictic = [
    { src: grapImg, link: "https://demo-momo.com" },
    { src: beImg, link: "https://demo-vietcombank.com" },
    { src: shopeImg, link: "https://demo-agribank.com" }
  ];

  return (
    <footer>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        backgroundColor: "#339BE5",
        width: "100%",
        alignItems: "stretch"
      }}>
        <div style={colStyle}>
          <h3 style={{ textAlign: "center" }}>Thông tin liên hệ</h3>
          <p><b><br /> Thành viên Trường Đại Học Công Nghiệp TP.HCM</b></p>
          <p><b>Email: qnhax2845@gmail.com</b></p>
          <p><b>Điện thoại: 0123456789</b></p>
          <p><b>Địa chỉ: 12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM</b></p>
          <p><b>CSKH: 1900 1000</b></p>
        </div>

        <div style={{ ...colStyle, textAlign: "center" }}>
          <h3>Hỗ trợ khách hàng</h3>
          <p><b><br /> Tra cứu hóa đơn</b></p>
          <p style={{ ...linkStyle, fontWeight: "bold" }} onClick={() => onNavigate && onNavigate('faq')}>
            <b>FAQ</b>
          </p>
          <p><b>Bảo hành &amp; bảo trì</b></p>
          <p><b>Tin khuyến mãi</b></p>
          <p style={{ ...linkStyle, fontWeight: "bold" }} onClick={() => onNavigate && onNavigate('chinhsach')}>
            <b>Chính sách giao hàng</b>
          </p>
          <p style={{ ...linkStyle, fontWeight: "bold" }} onClick={() => onNavigate && onNavigate('chinhsach')}>
            <b>Chính sách thanh toán</b>
          </p>
        </div>

        <div style={colStyle}>
          <h3 style={{ textAlign: "center" }}>Về thương hiệu</h3>
          <div style={{ display: "flex" }}>
            <div style={{ flex: "1 1 50px", textAlign: "center" }}>
              <p><b>Giới thiệu website</b></p>
              <p><b>Tuyển dụng</b></p>
              <p><b>Chính sách bảo mật</b></p>
              <p><b>Điều khoản sử dụng</b></p>
            </div>
            <div style={{ flex: "1 1 50px", textAlign: "center" }}>
              <p><b>Chấp nhận thanh toán</b></p>
              <IconGrid icons={ListPay} rows={2} cols={4} />
              <p><b>Đối tác vận chuyển </b></p>
              <IconGrid icons={Listlogictic} rows={1} cols={3} />
            </div>
          </div>
        </div>

        <div style={{ ...colStyle, borderRight: "none" }}>
          <h3 style={{ textAlign: "center" }}>Kết nối với chúng tôi</h3>
          <br />
          <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "25px"
          }}>
            <img src={qrImg} style={{ width: "120px", height: "120px" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <img src={appImg} style={{ width: "160px" }} />
              <img src={googlePlayImg} style={{ width: "160px" }} />
            </div>
          </div>
          <IconGrid icons={Listlogictic} rows={1} cols={3} size={60} />
        </div>
      </div>
    </footer>
  );
}

export default Footer;