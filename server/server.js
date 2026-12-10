import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import mongoSanitize from "mongo-sanitize";
import { Server as SocketServer } from "socket.io";
import jwt from "jsonwebtoken";
import { connectDatabase } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import foodRoutes from "./routes/foods.js";
import categoryRoutes from "./routes/categories.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import profileRoutes from "./routes/profile.js";
import subscriptionRoutes from "./routes/subscriptions.js";
import groupRoutes from "./routes/groups.js";
import vendorRoutes from "./routes/vendor.js";
import reviewRoutes from "./routes/reviews.js";
import uploadRoutes from "./routes/uploads.js";
import aiRoutes from "./routes/ai.js";
import { errorHandler, notFound } from "./middleware/errors.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });
dotenv.config();
import "express-async-errors";

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(Object.assign(new Error("Origin is not allowed."), { status: 403 }));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
}));
app.use(cookieParser());
app.use(hpp());
app.use((req, res, next) => {
  if (req.body) req.body = mongoSanitize(req.body);
  if (req.query) req.query = mongoSanitize(req.query);
  if (req.params) req.params = mongoSanitize(req.params);
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(fileURLToPath(new URL("./uploads/", import.meta.url)), {
  dotfiles: "deny",
  index: false,
  maxAge: "1d"
}));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/ai", aiRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
export { app };
try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
  await connectDatabase();
  const server = createServer(app);
  const io = new SocketServer(server, {
    cors: { origin: allowedOrigins, credentials: true }
  });
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.cookie?.match(/cravecart_session=([^;]+)/)?.[1];
    if (!token) return next(new Error("Authentication required."));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      return next();
    } catch {
      return next(new Error("Invalid session."));
    }
  });
  io.on("connection", (socket) => {
    socket.join(`user:${socket.user.sub}`);
    if (socket.user.role) socket.join(`role:${socket.user.role}`);
  });
  app.locals.io = io;
  server.listen(port, () => console.log(`CraveCart API listening on http://localhost:${port}`));
} catch (error) {
  if (error.message?.includes("Could not connect to any servers")) {
    console.error("MongoDB Atlas blocked the connection. Add this machine's public IP under Atlas Network Access, then restart the server.");
  }
  console.error("Could not start CraveCart API:", error.message);
  process.exitCode = 1;
}
