const onlineUsers = new Map();

const registerWorkspaceEvents = (io) => {
  io.on("connection", (socket) => {

    console.log(`User Connected : ${socket.id}`);

    /**
     * Join Workspace
     */
    socket.on("join-workspace", ({ workspaceId, userId }) => {

      socket.join(workspaceId);

      onlineUsers.set(socket.id, {
        socketId: socket.id,
        workspaceId,
        userId,
      });

      console.log(
        `User ${userId} joined workspace ${workspaceId}`
      );

      io.to(workspaceId).emit("user-joined", {
        userId,
        socketId: socket.id,
      });
    });

    /**
     * Leave Workspace
     */
    socket.on("leave-workspace", ({ workspaceId, userId }) => {

      socket.leave(workspaceId);

      onlineUsers.delete(socket.id);

      io.to(workspaceId).emit("user-left", {
        userId,
      });

      console.log(
        `User ${userId} left workspace ${workspaceId}`
      );
    });

    /**
     * Test Message
     */
    socket.on("workspace-message", ({ workspaceId, message }) => {

      io.to(workspaceId).emit("workspace-message", {
        socketId: socket.id,
        message,
      });

    });

    /**
     * Disconnect
     */
    socket.on("disconnect", () => {

      const user = onlineUsers.get(socket.id);

      if (user) {

        io.to(user.workspaceId).emit("user-left", {
          userId: user.userId,
        });

        onlineUsers.delete(socket.id);
      }

      console.log(`Disconnected : ${socket.id}`);
    });

  });
};

module.exports = registerWorkspaceEvents;