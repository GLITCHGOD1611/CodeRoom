const File = require("../models/File");

const onlineUsers = new Map();
const saveTimers = new Map();

const registerWorkspaceEvents = (io) => {
  io.on("connection", (socket) => {
    console.log(`✅ User Connected: ${socket.id}`);

    /**
     * Join Workspace
     */
    socket.on("join-workspace", ({ workspaceId }) => {
      const userId = socket.user._id.toString();

      socket.join(workspaceId);

      onlineUsers.set(socket.id, {
        socketId: socket.id,
        workspaceId,
        userId,
      });

      console.log(`User ${userId} joined workspace ${workspaceId}`);

      io.to(workspaceId).emit("user-joined", {
        userId,
        onlineUsers: Array.from(onlineUsers.values()).filter(
          (user) => user.workspaceId === workspaceId
        ),
      });
    });

    /**
     * Leave Workspace
     */
    socket.on("leave-workspace", ({ workspaceId }) => {
      const userId = socket.user._id.toString();

      socket.leave(workspaceId);

      onlineUsers.delete(socket.id);

      io.to(workspaceId).emit("user-left", {
        userId,
        onlineUsers: Array.from(onlineUsers.values()).filter(
          (user) => user.workspaceId === workspaceId
        ),
      });

      console.log(`User ${userId} left workspace ${workspaceId}`);
    });

    /**
     * Workspace Chat
     */
    socket.on("workspace-message", ({ workspaceId, message }) => {
      io.to(workspaceId).emit("workspace-message", {
        sender: socket.user.username,
        userId: socket.user._id,
        message,
        timestamp: new Date(),
      });
    });

    /**
     * Live Code Synchronization
     */
    socket.on("code-change", ({ workspaceId, fileId, content }) => {
      // Send changes to everyone except sender
      socket.to(workspaceId).emit("code-updated", {
        fileId,
        content,
        updatedBy: socket.user._id,
        timestamp: new Date(),
      });

      // Reset previous timer
      if (saveTimers.has(fileId)) {
        clearTimeout(saveTimers.get(fileId));
      }

      // Save after 2 seconds of inactivity
      const timer = setTimeout(async () => {
        try {
          await File.findByIdAndUpdate(fileId, {
            content,
          });

          console.log(`💾 Auto Saved File: ${fileId}`);
        } catch (error) {
          console.error("Auto Save Error:", error.message);
        }

        saveTimers.delete(fileId);
      }, 2000);

      saveTimers.set(fileId, timer);
    });

    /**
     * Disconnect
     */
    socket.on("disconnect", () => {
      const user = onlineUsers.get(socket.id);

      if (user) {
        onlineUsers.delete(socket.id);

        io.to(user.workspaceId).emit("user-left", {
          userId: user.userId,
          onlineUsers: Array.from(onlineUsers.values()).filter(
            (u) => u.workspaceId === user.workspaceId
          ),
        });

        console.log(`User ${user.userId} disconnected`);
      }

      console.log(`❌ Socket Disconnected: ${socket.id}`);
    });
  });
};

module.exports = registerWorkspaceEvents;