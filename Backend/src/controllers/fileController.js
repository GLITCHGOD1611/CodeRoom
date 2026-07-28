const fileService = require("../services/fileService");

// Create File
const createFile = async (req, res) => {
  try {
    const file = await fileService.createFile(
      req.params.workspaceId,
      req.user._id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "File created successfully",
      data: file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Files
const getWorkspaceFiles = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";

    const files = await fileService.getWorkspaceFiles(
      req.params.workspaceId,
      req.user._id,
      page,
      limit,
      search
    );

    res.status(200).json({
      success: true,
      data: files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single File
const getFileById = async (req, res) => {
  try {
    const file = await fileService.getFileById(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      data: file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update File
const updateFile = async (req, res) => {
  try {
    const file = await fileService.updateFile(
      req.params.id,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "File updated successfully",
      data: file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete File
const deleteFile = async (req, res) => {
  try {
    await fileService.deleteFile(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createFile,
  getWorkspaceFiles,
  getFileById,
  updateFile,
  deleteFile,
};