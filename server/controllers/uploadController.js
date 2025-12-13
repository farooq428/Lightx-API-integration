const fetch = require("node-fetch"); // npm install node-fetch@2
const { createCanvas, loadImage } = require("canvas");
require("dotenv").config();

const apiKey = process.env.LIGHTX_API_KEY;

exports.uploadToLightX = async (req, res) => {
  try {
    const { size, contentType, base64Data } = req.body;

    // Validate required fields
    if (!size || !contentType || !base64Data)
      return res.status(400).json({ error: "Missing required fields" });

    if (size > 5 * 1024 * 1024)
      return res.status(400).json({ error: "Image size exceeds 5 MB" });

    // Decode base64 to validate dimensions
    const buffer = Buffer.from(base64Data, "base64");
    const img = await loadImage(buffer);
    if (img.width < 512 || img.height < 512)
      return res.status(400).json({ error: "Image dimensions must be at least 512x512" });

    // Step 1: Request upload URL
    const uploadResp = await fetch(
      "https://api.lightxeditor.com/external/api/v2/uploadImageUrl",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          uploadType: "imageBase64",
          size,
          contentType,
          base64Data,
        }),
      }
    );

    const uploadData = await uploadResp.json();
    if (!uploadData?.body?.uploadImage)
      return res.status(500).json({ error: "No upload URL returned" });

    const uploadUrl = uploadData.body.uploadImage;

    // Step 2: PUT the actual image to LightX server
    const putResp = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: buffer,
    });

    if (!putResp.ok)
      return res.status(500).json({ error: "Failed to upload image to LightX" });

    // Return final imageUrl for removal
    res.json({ imageUrl: uploadData.body.imageUrl });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.toString() });
  }
};
