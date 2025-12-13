const express = require("express");
const multer = require("multer");
const router = express.Router();

const bgRemoveController = require("../controllers/bgRemoveController");

// Multer setup (temporary upload folder)
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

/**
 * MAIN API
 * Upload image → Remove background → Return result
 */
router.post(
  "/remove-background",
  upload.single("image"),
  bgRemoveController.removeBackground
);

/**
 * Health check
 */
router.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "LightX Background Remover",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
