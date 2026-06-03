require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectMongoDB = require("./config/mongodb");

const authRoutes = require("./routes/authRoutes");
const villaRoutes = require("./routes/villaRoutes");
const accessRoutes = require("./routes/accessRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const vendorRoutes = require("./routes/vendorRoutes");

const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "public/images")));

connectMongoDB();

app.use("/api/auth", authRoutes);
app.use("/api/villa", villaRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/vendors", vendorRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

