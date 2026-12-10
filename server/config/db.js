import mongoose from "mongoose";

export function validateMongoUri(uri) {
  if (!uri) throw new Error("MONGODB_URI must be set.");

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("MONGODB_URI is malformed. Copy the connection string from MongoDB Atlas.");
  }

  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error("MONGODB_URI must use the mongodb:// or mongodb+srv:// scheme.");
  }
  if (parsed.protocol === "mongodb+srv:" && (!parsed.username || !parsed.password)) {
    throw new Error("Atlas MONGODB_URI must include a database username and password.");
  }
  if (parsed.hostname.toLowerCase() === "cluster.mongodb.net" || parsed.hostname.includes("<")) {
    throw new Error("Replace the Atlas MONGODB_URI placeholder host with your actual cluster hostname.");
  }
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  validateMongoUri(uri);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 15000
  });
  console.log("Connected to MongoDB.");
}
