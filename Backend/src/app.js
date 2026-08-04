const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const fileRoutes = require("./routes/fileRoutes");


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));


app.use("/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api", fileRoutes);

module.exports = app;