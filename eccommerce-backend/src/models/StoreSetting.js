import mongoose from "mongoose";

const storeSettingSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: "Mughal Store" },
    storeEmail: { type: String, default: "support@mughalstore.com" },
    primaryPhone: { type: String, default: "" },
    secondaryPhone: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("StoreSetting", storeSettingSchema);
