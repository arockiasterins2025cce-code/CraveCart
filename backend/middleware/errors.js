export function notFound(req, res) {
  res.status(404).json({ message: "The requested resource was not found." });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === "MulterError") {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ message: status === 413 ? "Image files must be 5 MB or smaller." : error.message });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(" ") });
  }
  if (error.code === 11000) return res.status(409).json({ message: "That value is already in use." });
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid resource identifier." });
  console.error(error);
  return res.status(error.status || 500).json({
    message: error.status ? error.message : "Something went wrong. Please try again."
  });
}
