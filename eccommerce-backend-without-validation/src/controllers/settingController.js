import StoreSetting from '../models/StoreSetting.js';

// GET /api/store/settings
export const getStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSetting.findOne();
    if (!settings) {
      settings = await StoreSetting.create({});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// PUT /api/store/settings
export const updateStoreSettings = async (req, res) => {
  try {
    let settings = await StoreSetting.findOne();
    
    if (!settings) {
      settings = new StoreSetting(req.body);
    } else {
      settings.storeName = req.body.storeName;
      settings.storeEmail = req.body.storeEmail;
      settings.primaryPhone = req.body.primaryPhone;
      settings.secondaryPhone = req.body.secondaryPhone;
    }

    const updatedSettings = await settings.save();
    
    res.json({
      success: true,
      message: 'Store settings updated successfully',
      data: updatedSettings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};