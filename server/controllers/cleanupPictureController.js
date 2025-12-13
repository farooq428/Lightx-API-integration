const axios = require("axios");
async function uploadImage(file) {
const metaRes = await axios.post(
"https://api.lightxeditor.com/external/api/v2/uploadImageUrl",
{
uploadType: "imageUrl",
size: file.size,
contentType: file.mimetype,
},
{
headers: {
"Content-Type": "application/json",
"x-api-key": LIGHTX_KEY,
},
}
);


const { uploadImage, imageUrl } = metaRes.data.body;


await axios.put(uploadImage, fs.readFileSync(file.path), {
headers: { "Content-Type": file.mimetype },
});


return imageUrl;
}


exports.cleanupPicture = async (req, res) => {
try {
const imageUrl = await uploadImage(req.files.image[0]);
const maskUrl = await uploadImage(req.files.mask[0]);


const orderRes = await axios.post(
"https://api.lightxeditor.com/external/api/v2/cleanup-picture",
{ imageUrl, maskedImageUrl: maskUrl },
{
headers: {
"Content-Type": "application/json",
"x-api-key": LIGHTX_KEY,
},
}
);


const orderId = orderRes.data.body.orderId;


let statusRes;
for (let i = 0; i < 5; i++) {
await new Promise(r => setTimeout(r, 3000));


statusRes = await axios.post(
"https://api.lightxeditor.com/external/api/v2/order-status",
{ orderId },
{
headers: {
"Content-Type": "application/json",
"x-api-key": LIGHTX_KEY,
},
}
);


if (statusRes.data.body.status === "active") break;
if (statusRes.data.body.status === "failed") throw new Error("Processing failed");
}


res.json({ output: statusRes.data.body.output });
} catch (err) {
res.status(500).json({ error: err.message });
}
};