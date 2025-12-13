const express = require("express");
const cors = require("cors");
const uploadRoutes = require("./routes/uploadRoutes");
const bgRoutes = require("./routes/bgRemoveRoutes");
const cleanupRoutes = require("./routes/cleanupPictureRoutes");


const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api", uploadRoutes);
app.use("/bg", bgRoutes);
app.use("/clean", cleanupRoutes);
app.listen(5000, () => console.log("Server running on port 5000"));
