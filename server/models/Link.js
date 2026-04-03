import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalUrl: { type: String, required: true },
    shortCode: { type: String, required: true, unique: true, index: true },
    clickCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Link", linkSchema);
