import { Router } from "express";
import multer from "multer";
import { authenticate, requireApprovedVendor } from "../middleware/auth.js";
import { v2 as cloudinary } from "cloudinary";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const accepted = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    const error = accepted ? null : Object.assign(new Error("Upload a JPG, PNG, or WebP image."), { status: 400 });
    callback(error, accepted);
  }
});
function detectImageType(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return "jpg";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

router.post("/", authenticate, (req, res, next) => {
  if (req.user.role === "admin") return next();
  if (req.user.role === "vendor") return requireApprovedVendor(req, res, next);
  return res.status(403).json({ message: "Only approved vendors and administrators can upload food images." });
}, upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  const extension = detectImageType(req.file.buffer);
  if (!extension) return res.status(400).json({ message: "The selected file is not a supported image." });
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ success: false, message: "Cloudinary is not configured on this server." });
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "cravecart", resource_type: "image", format: extension },
      (error, upload) => error ? reject(error) : resolve(upload)
    );
    stream.end(req.file.buffer);
  });
  return res.status(201).json({ success: true, image: result.secure_url, publicId: result.public_id });
});

export default router;
