const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const workspaceAccess = require("../middleware/workspaceAccess");
const {
  createFileValidation,
} = require("../validators/fileValidator");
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
  createFileValidation,
  workspaceAccess,
  validateRequest,
  createFile
);

// Get All Files in Workspace
router.get(
  "/workspaces/:workspaceId/files",
  protect,
  workspaceAccess,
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