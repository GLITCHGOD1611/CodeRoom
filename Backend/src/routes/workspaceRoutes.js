const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  addMember,
} = require("../controllers/workspaceController");

router.post("/", protect, createWorkspace);

router.get("/", protect, getWorkspaces);

router.get("/:id", protect, getWorkspaceById);

router.put("/:id", protect, updateWorkspace);

router.delete("/:id", protect, deleteWorkspace);

router.post("/:id/members", protect, addMember);

module.exports = router;