const fetch = require("node-fetch");
require("dotenv").config();
const apiKey = process.env.LIGHTX_API_KEY;

exports.removeBackground = async (req, res) => {
  try {
    const { imageUrl, background } = req.body;
    if (!imageUrl)
      return res.status(400).json({ error: "imageUrl is required" });

    // Step 1: Remove background
    const removeResp = await fetch(
      "https://api.lightxeditor.com/external/api/v2/remove-background",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          imageUrl,
          background: background || "transparent",
        }),
      }
    );

    const removeData = await removeResp.json();
    if (!removeData?.body?.orderId)
      return res.status(500).json({ error: "Failed to start background removal" });

    const orderId = removeData.body.orderId;
    console.log("Background removal started. Order ID:", orderId);

    // Step 2: Poll order status
    let maxRetries = 5;
    let attempt = 0;
    let finalOutput = null;

    while (attempt < maxRetries) {
      attempt++;
      await new Promise((r) => setTimeout(r, 3000)); // wait 3 sec

      const statusResp = await fetch(
        "https://api.lightxeditor.com/external/api/v2/order-status",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
          },
          body: JSON.stringify({ orderId }),
        }
      );

      const statusData = await statusResp.json();
      console.log(`Polling status (attempt ${attempt}):`, statusData);

      if (statusData.body?.status === "active") {
        finalOutput = statusData.body.output;
        break;
      } else if (statusData.body?.status === "failed" || statusData.status === "FAIL") {
        return res.status(500).json({
          error: "Background removal failed",
          details: statusData,
        });
      }
    }

    if (!finalOutput)
      return res.status(500).json({ error: "Background removal not completed after max retries" });

    res.json({ resultUrl: finalOutput });
  } catch (err) {
    console.error("BG remover error:", err);
    res.status(500).json({ error: err.toString() });
  }
};
