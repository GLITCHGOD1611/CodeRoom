const isValidObjectId = (id) => {
  return typeof id === "string" &&
    /^[0-9a-fA-F]{24}$/.test(id);
};

const validateWorkspaceId = (workspaceId) => {
  return isValidObjectId(workspaceId);
};

const validateFileId = (fileId) => {
  return isValidObjectId(fileId);
};

const validateMessage = (message) => {
  return (
    typeof message === "string" &&
    message.trim().length > 0 &&
    message.length <= 2000
  );
};

const validateContent = (content) => {
  return (
    typeof content === "string" &&
    content.length <= 1000000
  );
};

const validatePosition = (position) => {
  return (
    position &&
    Number.isInteger(position.lineNumber) &&
    Number.isInteger(position.column) &&
    position.lineNumber >= 1 &&
    position.column >= 1
  );
};

module.exports = {
  isValidObjectId,
  validateWorkspaceId,
  validateFileId,
  validateMessage,
  validateContent,
  validatePosition,
};