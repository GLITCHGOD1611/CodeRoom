const Workspace = require("../models/Workspace");
const File = require("../models/File");

/*
|--------------------------------------------------------------------------
| Check Workspace Access
|--------------------------------------------------------------------------
*/

const checkWorkspaceMembership = async (socket, workspaceId) => {
  if (!workspaceId) {
    throw new Error("Workspace ID is required");
  }

  const userId = socket.user._id;

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    $or: [
      { owner: userId },
      { members: userId },
    ],
  });

  if (!workspace) {
    throw new Error("You are not a member of this workspace");
  }

  return workspace;
};

/*
|--------------------------------------------------------------------------
| Check File Access
|--------------------------------------------------------------------------
*/

const checkFileAccess = async (
  socket,
  workspaceId,
  fileId
) => {
  if (!fileId) {
    throw new Error("File ID is required");
  }

  // First check workspace access
  await checkWorkspaceMembership(
    socket,
    workspaceId
  );

  // Then check file
  const file = await File.findOne({
    _id: fileId,
    workspace: workspaceId,
  });

  if (!file) {
    throw new Error(
      "File does not belong to this workspace"
    );
  }

  return file;
};

module.exports = {
  checkWorkspaceMembership,
  checkFileAccess,
};