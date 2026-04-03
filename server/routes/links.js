import { Router } from "express";
import { body, validationResult } from "express-validator";
import { nanoid } from "nanoid";
import { authRequired } from "../middleware/auth.js";
import Link from "../models/Link.js";

const router = Router();

function normalizeUrl(input) {
  const trimmed = String(input).trim();
  if (!trimmed) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProtocol);
    if (!["http:", "https:"].includes(u.protocol)) return null;
    return u.href;
  } catch {
    return null;
  }
}

function linkPayload(link, base) {
  const shortUrl = `${base}/${link.shortCode}`;
  return {
    id: link._id,
    shortCode: link.shortCode,
    shortUrl,
    originalUrl: link.originalUrl,
    clickCount: link.clickCount,
    active: link.active,
    createdAt: link.createdAt,
  };
}

router.use(authRequired);

router.get("/", async (req, res) => {
  const links = await Link.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();
  const base = (process.env.PUBLIC_BASE_URL || "").replace(/\/$/, "");
  res.json(links.map((link) => linkPayload(link, base)));
});

router.post(
  "/",
  [body("url").trim().notEmpty().withMessage("URL is required.")],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const normalized = normalizeUrl(req.body.url);
    if (!normalized) {
      return res.status(400).json({ message: "Enter a valid URL." });
    }
    const shortCode = nanoid(10);
    const link = await Link.create({
      userId: req.userId,
      originalUrl: normalized,
      shortCode,
    });
    const base = (process.env.PUBLIC_BASE_URL || "").replace(/\/$/, "");
    res.status(201).json(linkPayload(link, base));
  }
);

router.patch("/:id/toggle", async (req, res) => {
  const link = await Link.findOne({ _id: req.params.id, userId: req.userId });
  if (!link) {
    return res.status(404).json({ message: "Link not found." });
  }
  link.active = !link.active;
  await link.save();
  res.json({ active: link.active });
});

export default router;
