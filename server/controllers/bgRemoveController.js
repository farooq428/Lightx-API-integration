// controllers/bgRemoveController.js

const axios = require("axios");
const fs = require("fs");
require("dotenv").config();

const API_KEY = process.env.LIGHTX_API_KEY;
const BASE_URL = "https://api.lightxeditor.com/external/api";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

exports.removeBackground = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const imagePath = req.file.path;
    const fileSize = fs.statSync(imagePath).size;

    if (fileSize > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "Image size must be under 5MB" });
    }

    /* ---------------- STEP 1: GET UPLOAD URL ---------------- */
    const uploadUrlResp = await axios.post(
      `${BASE_URL}/v2/uploadImageUrl`,
      {
        uploadType: "imageUrl",
        size: fileSize,
        contentType: req.file.mimetype,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
        },
      }
    );

    if (uploadUrlResp.data.statusCode !== 2000) {
      return res.status(500).json({ error: "Failed to get upload URL" });
    }

    const { uploadImage, imageUrl } = uploadUrlResp.data.body;

    /* ---------------- STEP 2: UPLOAD IMAGE ---------------- */
    const imageBuffer = fs.readFileSync(imagePath);
    await axios.put(uploadImage, imageBuffer, {
      headers: {
        "Content-Type": req.file.mimetype,
      },
    });

    /* ---------------- STEP 3: REMOVE BACKGROUND ---------------- */
    const removeResp = await axios.post(
      `${BASE_URL}/v1/remove-background`,
      {
        imageUrl,
        background: req.body.background || "transparent",
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
        },
      }
    );

    if (removeResp.data.statusCode !== 2000) {
      return res.status(500).json({ error: "Background removal failed" });
    }

    const orderId = removeResp.data.body.orderId;

    /* ---------------- STEP 4: POLL STATUS ---------------- */
    let attempts = 0;
    const maxRetries = 5;

    while (attempts < maxRetries) {
      attempts++;
      await sleep(3000);

      const statusResp = await axios.post(
        `${BASE_URL}/v1/order-status`,
        { orderId },
        {
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_KEY,
          },
        }
      );

      const status = statusResp.data.body;

      if (status.status === "active") {
        return res.json({
          success: true,
          resultUrl: status.output,
          maskUrl: status.mask,
        });
      }

      if (status.status === "failed") {
        return res.status(500).json({
          error: "Background removal failed",
          details: status,
        });
      }
    }

    return res.status(500).json({
      error: "Processing timeout",
    });
  } catch (error) {
    console.error("LightX error:", error.message);
    res.status(500).json({ error: error.message });
  }
};
