const express = require("express");
const multer = require("multer");
const { cleanupPicture } = require("../controllers/cleanupPictureController");


const router = express.Router();
const upload = multer({ dest: "uploads/" });


router.post(
"/cleanup-picture",
upload.fields([
{ name: "image", maxCount: 1 },
{ name: "mask", maxCount: 1 },
]),
cleanupPicture
);


module.exports = router;