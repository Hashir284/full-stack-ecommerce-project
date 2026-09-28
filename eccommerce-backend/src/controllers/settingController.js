import StoreSetting from "../models/StoreSetting.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/store/settings
export const getStoreSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSetting.findOne();
  if (!settings) {
    settings = await StoreSetting.create({});
  }
  return success(res, 200, "Store settings fetched", settings);
});

// PUT /api/store/settings
export const updateStoreSettings = asyncHandler(async (req, res) => {
  const { storeName, storeEmail, primaryPhone, secondaryPhone } = req.body;

  let settings = await StoreSetting.findOne();
  if (!settings) {
    settings = new StoreSetting({});
  }

  if (storeName !== undefined) settings.storeName = String(storeName).slice(0, 120);
  if (storeEmail !== undefined) settings.storeEmail = String(storeEmail).slice(0, 120);
  if (primaryPhone !== undefined) settings.primaryPhone = String(primaryPhone).slice(0, 30);
  if (secondaryPhone !== undefined) settings.secondaryPhone = String(secondaryPhone).slice(0, 30);

  const updated = await settings.save();
  return success(res, 200, "Store settings updated successfully", updated);
});
