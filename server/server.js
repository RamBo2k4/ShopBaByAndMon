import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const mongoUri =
  process.env.MONGODB_URI ||
  (isProduction ? "" : "mongodb://127.0.0.1:27017/testDB");
const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!mongoUri) {
  throw new Error("MONGODB_URI must be configured in production.");
}
if (isProduction && configuredOrigins.length === 0) {
  throw new Error("CLIENT_ORIGIN must be configured in production.");
}

app.use(
  cors({
    origin:
      configuredOrigins.length > 0
        ? configuredOrigins
        : ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);
app.use(express.json());

console.log("SERVER START");

const scryptAsync = promisify(scrypt);

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
};

const verifyPassword = async (storedPassword, submittedPassword) => {
  if (
    typeof storedPassword !== "string" ||
    typeof submittedPassword !== "string"
  ) {
    return false;
  }
  if (!storedPassword.startsWith("scrypt$")) {
    return storedPassword === submittedPassword;
  }

  const [, salt, hash] = storedPassword.split("$");
  if (!salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  if (expected.length !== 64) return false;

  const actual = await scryptAsync(submittedPassword, salt, expected.length);
  return timingSafeEqual(expected, actual);
};

const User = mongoose.model("User", {
  fullName: String,
  phone: String,
  password: String,
});

const Product = mongoose.model(
  "Product",
  new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    oldPrice: { type: Number, required: true, min: 0 },
    newPrice: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    categoryLabel: { type: String, trim: true },
    sold: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0 },
    age: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    imageCredit: String,
    imageSource: String,
    imageLicense: String,
  })
);

const Voucher = mongoose.model(
  "Voucher",
  new mongoose.Schema({
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    title: { type: String, required: true, trim: true },
    minOrder: { type: Number, required: true, min: 0 },
    type: { type: String, required: true, enum: ["percent", "fixed"] },
    value: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, min: 0 },
    expire: { type: String, required: true, trim: true },
  })
);

const Order = mongoose.model(
  "Order",
  new mongoose.Schema(
    {
      customer: {
        fullName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
      },
      shippingAddress: {
        fullName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
      },
      items: [
        {
          productId: mongoose.Schema.Types.Mixed,
          name: { type: String, required: true },
          brand: String,
          price: { type: Number, required: true, min: 0 },
          quantity: { type: Number, required: true, min: 1 },
          image: String,
        },
      ],
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
      voucherCode: { type: String, default: "" },
      status: { type: String, default: "pending" },
    },
    { timestamps: true }
  )
);

const cartItemSchema = new mongoose.Schema(
  {
    productId: mongoose.Schema.Types.Mixed,
    name: { type: String, required: true, trim: true },
    brand: String,
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: String,
  },
  { _id: false }
);

const Cart = mongoose.model(
  "Cart",
  new mongoose.Schema(
    {
      phone: { type: String, required: true, unique: true, trim: true },
      items: [cartItemSchema],
    },
    { timestamps: true }
  )
);

app.get("/products", async (_req, res) => {
  try {
    const products = await Product.find()
      .select("-_id -__v")
      .sort({ id: 1 })
      .lean();
    return res.json({ success: true, products });
  } catch (error) {
    console.error("Lỗi tải danh sách sản phẩm:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể tải danh sách sản phẩm.",
    });
  }
});

app.get("/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({ success: connected });
});

app.get("/vouchers", async (_req, res) => {
  try {
    const vouchers = await Voucher.find()
      .select("-_id -__v")
      .sort({ _id: 1 })
      .lean();
    return res.json({ success: true, vouchers });
  } catch (error) {
    console.error("Lỗi tải danh sách voucher:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể tải danh sách voucher.",
    });
  }
});

app.get("/cart/:phone", async (req, res) => {
  try {
    const userExists = await User.exists({ phone: req.params.phone });
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    const cart = await Cart.findOne({ phone: req.params.phone }).lean();
    return res.json({ success: true, items: cart?.items || [] });
  } catch (error) {
    console.error("Lỗi tải giỏ hàng:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể tải giỏ hàng.",
    });
  }
});

app.put("/cart/:phone", async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items)) {
    return res.status(400).json({
      success: false,
      message: "Danh sách sản phẩm trong giỏ không hợp lệ.",
    });
  }

  const invalidItem = items.some(
    (item) =>
      !item.name?.trim() ||
      !Number.isFinite(Number(item.price)) ||
      Number(item.price) < 0 ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
  );
  if (invalidItem) {
    return res.status(400).json({
      success: false,
      message: "Thông tin sản phẩm hoặc số lượng không hợp lệ.",
    });
  }

  try {
    const userExists = await User.exists({ phone: req.params.phone });
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    const normalizedItems = items.map((item) => ({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));
    await Cart.findOneAndUpdate(
      { phone: req.params.phone },
      { $set: { items: normalizedItems } },
      { upsert: true, new: true, runValidators: true }
    );

    return res.json({ success: true });
  } catch (error) {
    console.error("Lỗi lưu giỏ hàng:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể lưu giỏ hàng.",
    });
  }
});

app.post("/login", async (req, res) => {
  const { phone, password } = req.body;

  if (typeof phone !== "string" || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      message: "Vui lòng nhập tài khoản và mật khẩu.",
    });
  }

  try {
    const user = await User.findOne({ phone });
    if (!user || !(await verifyPassword(user.password, password))) {
      return res.json({
        success: false,
        message: "Sai tài khoản hoặc mật khẩu",
      });
    }

    if (!user.password.startsWith("scrypt$")) {
      user.password = await hashPassword(password);
      await user.save();
    }

    return res.json({
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể đăng nhập.",
    });
  }
});

app.post("/register", async (req, res) => {
  const { fullName, phone, password } = req.body;

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "Vui lòng nhập đầy đủ thông tin đăng ký.",
    });
  }

  try {
    const exist = await User.findOne({ phone });
    if (exist) {
      return res.json({
        success: false,
        message: "Số điện thoại đã tồn tại",
      });
    }

    const newUser = await User.create({
      fullName: fullName.trim(),
      phone: phone.trim(),
      password: await hashPassword(password),
    });

    return res.json({
      success: true,
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        phone: newUser.phone,
      },
    });
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể đăng ký tài khoản.",
    });
  }
});

app.post("/orders", async (req, res) => {
  const { customer, shippingAddress, items, voucherCode } = req.body;
  const missingFields = [];

  if (!customer?.fullName?.trim()) missingFields.push("Tên tài khoản");
  if (!customer?.phone?.trim()) missingFields.push("Số điện thoại tài khoản");
  if (!shippingAddress?.fullName?.trim()) missingFields.push("Tên người nhận");
  if (!shippingAddress?.phone?.trim()) missingFields.push("Số điện thoại người nhận");
  if (!shippingAddress?.address?.trim()) missingFields.push("Địa chỉ cụ thể");
  if (!shippingAddress?.city?.trim()) missingFields.push("Thành phố");
  if (!Array.isArray(items) || items.length === 0) missingFields.push("Sản phẩm trong giỏ");

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Vui lòng bổ sung: ${missingFields.join(", ")}.`,
      missingFields,
    });
  }

  const invalidItem = items.some(
    (item) =>
      !item.name?.trim() ||
      !Number.isFinite(Number(item.price)) ||
      Number(item.price) < 0 ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
  );

  if (invalidItem) {
    return res.status(400).json({
      success: false,
      message: "Thông tin sản phẩm hoặc số lượng không hợp lệ.",
    });
  }

  const normalizedItems = items.map((item) => ({
    ...item,
    price: Number(item.price),
    quantity: Number(item.quantity),
  }));
  const subtotal = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const normalizedVoucherCode =
    typeof voucherCode === "string" ? voucherCode.trim().toUpperCase() : "";

  try {
    let normalizedDiscount = 0;
    if (normalizedVoucherCode) {
      const voucher = await Voucher.findOne({
        code: normalizedVoucherCode,
      }).lean();
      if (!voucher) {
        return res.status(400).json({
          success: false,
          message: "Mã giảm giá không tồn tại.",
        });
      }

      const expireDate = new Date(`${voucher.expire}T23:59:59`);
      if (Number.isNaN(expireDate.getTime()) || expireDate < new Date()) {
        return res.status(400).json({
          success: false,
          message: "Mã giảm giá đã hết hạn.",
        });
      }
      if (subtotal < voucher.minOrder) {
        return res.status(400).json({
          success: false,
          message: `Đơn hàng tối thiểu ${voucher.minOrder.toLocaleString("vi-VN")} VND để dùng mã này.`,
        });
      }

      if (voucher.type === "fixed") {
        normalizedDiscount = Math.min(voucher.value, subtotal);
      } else {
        normalizedDiscount = Math.round((subtotal * voucher.value) / 100);
        if (typeof voucher.maxDiscount === "number") {
          normalizedDiscount = Math.min(
            normalizedDiscount,
            voucher.maxDiscount
          );
        }
        normalizedDiscount = Math.min(normalizedDiscount, subtotal);
      }
    }

    const order = await Order.create({
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
      },
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
      },
      items: normalizedItems,
      subtotal,
      discount: normalizedDiscount,
      total: subtotal - normalizedDiscount,
      voucherCode: normalizedVoucherCode,
    });

    return res.status(201).json({
      success: true,
      order: { id: order._id, createdAt: order.createdAt },
    });
  } catch (error) {
    console.error("Lỗi lưu đơn hàng:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể lưu đơn hàng. Vui lòng thử lại.",
    });
  }
});

app.get("/orders/:phone", async (req, res) => {
  try {
    const userExists = await User.exists({ phone: req.params.phone });
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản.",
      });
    }

    const orders = await Order.find({ "customer.phone": req.params.phone })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, orders });
  } catch (error) {
    console.error("Lỗi tải thông báo đơn hàng:", error);
    return res.status(500).json({
      success: false,
      message: "Máy chủ không thể tải thông báo đơn hàng.",
    });
  }
});

const port = Number(process.env.PORT) || 5000;

try {
  await mongoose.connect(mongoUri);
  console.log("MongoDB OK");
  app.listen(port, "0.0.0.0", () => console.log(`Server chạy ${port}`));
} catch (error) {
  console.error("MongoDB connection failed:", error);
  process.exitCode = 1;
}