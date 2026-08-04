const File = require("../models/File");
const Workspace = require("../models/Workspace");

/**
 * Create a new file inside a workspace
 */
const createFile = async (workspaceId, userId, fileData) => {
  // Check if workspace exists
  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found");
  }

  // Check if user is owner or member
  const isOwner = workspace.owner.toString() === userId.toString();

  const isMember = workspace.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (!isOwner && !isMember) {
    throw new Error("Access denied");
  }
  

  const file = await File.create({
    name: fileData.name,
    language: fileData.language,
    content: fileData.content || "",
    workspace: workspaceId,
    createdBy: userId,
  });

  return file;
};

/**
 * Get all files of a workspace
 */
const getWorkspaceFiles = async (
  workspaceId,
  userId,
  page = 1,
  limit = 10,
  search = ""
) => {
  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found");
  }

  const isOwner = workspace.owner.toString() === userId.toString();

  const isMember = workspace.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (!isOwner && !isMember) {
    throw new Error("Access denied");
  }

  const filter = {
    workspace: workspaceId,
  };

  if (search) {
    filter.name = {
      $regex: search,
      $options: "i",
    };
  }

  const files = await File.find(filter)
    .populate("createdBy", "username email")
    .sort({
      updatedAt: -1,
    })
    .skip((page - 1) * limit)
    .limit(limit);

  const totalFiles = await File.countDocuments(filter);

  return {
    totalFiles,
    currentPage: page,
    totalPages: Math.ceil(totalFiles / limit),
    files,
  };
};

/**
 * Get one file by ID
 */
const getFileById = async (fileId, userId) => {
  const file = await File.findById(fileId)
    .populate("createdBy", "username email")
    .populate("workspace", "name owner members");

  if (!file) {
    throw new Error("File not found");
  }

  const workspace = file.workspace;

  const isOwner = workspace.owner.toString() === userId.toString();

  const isMember = workspace.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (!isOwner && !isMember) {
    throw new Error("Access denied");
  }

  return file;
};

/**
 * Update file
 */
const updateFile = async (fileId, userId, updateData) => {
  const file = await File.findById(fileId).populate("workspace");

  if (!file) {
    throw new Error("File not found");
  }

  const workspace = file.workspace;

  const isOwner = workspace.owner.toString() === userId.toString();

  const isMember = workspace.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (!isOwner && !isMember) {
    throw new Error("Access denied");
  }

  if (updateData.name !== undefined) {
    file.name = updateData.name;
  }

  if (updateData.language !== undefined) {
    file.language = updateData.language;
  }

  if (updateData.content !== undefined) {
    file.content = updateData.content;
  }

  await file.save();

  return file;
};

/**
 * Delete file
 */
const deleteFile = async (fileId, userId) => {
  const file = await File.findById(fileId).populate("workspace");

  if (!file) {
    throw new Error("File not found");
  }

  const workspace = file.workspace;

  const isOwner = workspace.owner.toString() === userId.toString();

  if (!isOwner) {
    throw new Error("Only workspace owner can delete files");
  }

  await file.deleteOne();

  return;
};

module.exports = {
  createFile,
  getWorkspaceFiles,
  getFileById,
  updateFile,
  deleteFile,
};