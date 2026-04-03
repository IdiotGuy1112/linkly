import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import linkRoutes from "./routes/links.js";
import Link from "./models/Link.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/links", linkRoutes);

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.get("/:shortCode", async (req, res) => {
  const { shortCode } = req.params;
  if (shortCode.startsWith("api")) {
    return res.status(404).end();
  }
  const link = await Link.findOne({ shortCode });
  if (!link || !link.active) {
    return res.status(404).send("Link not found or inactive.");
  }
  link.clickCount += 1;
  await link.save();
  res.redirect(302, link.originalUrl);
});

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI in .env");
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error("Missing JWT_SECRET in .env");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Server http://localhost:${PORT}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
