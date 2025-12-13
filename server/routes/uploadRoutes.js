const express = require("express");
const router = express.Router();
const { uploadToLightX } = require("../controllers/uploadController");

router.post("/upload-lightx", uploadToLightX);

module.exports = router;
