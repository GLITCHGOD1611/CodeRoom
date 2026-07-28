const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createFile,
  getWorkspaceFiles,
  getFileById,
  updateFile,
  deleteFile,
} = require("../controllers/fileController");

// Create File
router.post(
  "/workspaces/:workspaceId/files",
  protect,
  createFile
);

// Get All Files in Workspace
router.get(
  "/workspaces/:workspaceId/files",
  protect,
  getWorkspaceFiles
);

// Get Single File
router.get(
  "/files/:id",
  protect,
  getFileById
);

// Update File
router.put(
  "/files/:id",
  protect,
  updateFile
);

// Delete File
router.delete(
  "/files/:id",
  protect,
  deleteFile
);

module.exports = router;