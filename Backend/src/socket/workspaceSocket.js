const File = require("../models/File");

const onlineUsers = new Map();
const saveTimers = new Map();

/**
 * Get unique online users inside a workspace
 *
 * Multiple sockets/tabs belonging to the same user
 * should appear as only ONE online user.
 */
const getWorkspaceOnlineUsers = (workspaceId) => {
  const users = new Map();

  for (const [socketId, userData] of onlineUsers.entries()) {
    if (userData.workspaceId === workspaceId) {
      users.set(userData.userId, {
        userId: userData.userId,
      });
    }
  }

  return Array.from(users.values());
};

/**
 * Check whether the user still has another
 * socket connected to the same workspace.
 */
const userHasOtherConnectionInWorkspace = (
  userId,
  workspaceId,
  currentSocketId
) => {
  for (const [socketId, userData] of onlineUsers.entries()) {
    if (
      socketId !== currentSocketId &&
      userData.userId === userId &&
      userData.workspaceId === workspaceId
    ) {
      return true;
    }
  }
  return false;
};

/**
 * Register Workspace Socket Events
 */

const registerWorkspaceEvents = (io) => {
  io.on("connection", (socket) => {
    console.log(`✅ User Connected: ${socket.id}`);

    /**
     * =====================================================
     * JOIN WORKSPACE
     * =====================================================
     */
    socket.on("join-workspace", ({ workspaceId }) => {
      try {
        if (!workspaceId) {
          return socket.emit("socket-error", {
            message: "Workspace ID is required",
          });
        }

        const userId = socket.user._id.toString();

        // Join Socket.IO room
        socket.join(workspaceId);

        // Store online connection
        onlineUsers.set(socket.id, {
          userId,
          workspaceId,
        });

        console.log(
          `🏠 User ${userId} joined workspace ${workspaceId}`
        );

        // Get current online users
        const onlineUsersInWorkspace =
          getWorkspaceOnlineUsers(workspaceId);

        // Send current users to the newly joined client
        socket.emit("online-users", {
          workspaceId,
          onlineUsers: onlineUsersInWorkspace,
        });

        // Notify everyone else
        socket.to(workspaceId).emit("user-joined", {
          userId,
          onlineUsers: onlineUsersInWorkspace,
        });
      } catch (error) {
        console.error(
          "Join Workspace Error:",
          error.message
        );
      }
    });

    /**
     * =====================================================
     * LEAVE WORKSPACE
     * =====================================================
     */
    socket.on("leave-workspace", ({ workspaceId }) => {
      try {
        if (!workspaceId) {
          return;
        }

        const userId = socket.user._id.toString();

        // Check if user has another connection
        const hasOtherConnection =
          userHasOtherConnectionInWorkspace(
            userId,
            workspaceId,
            socket.id
          );

        // Leave Socket.IO room
        socket.leave(workspaceId);

        // Remove current socket from online users
        onlineUsers.delete(socket.id);

        console.log(
          `🚪 User ${userId} left workspace ${workspaceId}`
        );

        // If another tab is still connected,
        // user should remain online.
        if (hasOtherConnection) {
          console.log(
            `🟢 User ${userId} still has another connection`
          );

          return;
        }

        const remainingUsers =
          getWorkspaceOnlineUsers(workspaceId);

        // Notify remaining users
        socket.to(workspaceId).emit("user-left", {
          userId,
          onlineUsers: remainingUsers,
        });
      } catch (error) {
        console.error(
          "Leave Workspace Error:",
          error.message
        );
      }
    });

    /**
     * =====================================================
     * WORKSPACE CHAT
     * =====================================================
     */
    socket.on(
      "workspace-message",
      ({ workspaceId, message }) => {
        try {
          if (!workspaceId || !message) {
            return socket.emit("socket-error", {
              message:
                "Workspace ID and message are required",
            });
          }

          const userId =
            socket.user._id.toString();

          io.to(workspaceId).emit(
            "workspace-message",
            {
              sender: socket.user.username,
              userId,
              message,
              timestamp: new Date(),
            }
          );

          console.log(
            `💬 Message sent by ${userId} in ${workspaceId}`
          );
        } catch (error) {
          console.error(
            "Workspace Message Error:",
            error.message
          );
        }
      }
    );

    /**
     * =====================================================
     * TYPING STARTED
     * =====================================================
     */
    socket.on(
      "typing-start",
      ({ workspaceId, fileId }) => {
        try {
          if (!workspaceId || !fileId) {
            return;
          }

          const userId =
            socket.user._id.toString();

          socket
            .to(workspaceId)
            .emit("typing-started", {
              userId,
              fileId,
            });

          console.log(
            `⌨️ User ${userId} started typing in workspace ${workspaceId}`
          );
        } catch (error) {
          console.error(
            "Typing Start Error:",
            error.message
          );
        }
      }
    );

    /**
     * =====================================================
     * TYPING STOPPED
     * =====================================================
     */
    socket.on(
      "typing-stop",
      ({ workspaceId, fileId }) => {
        try {
          if (!workspaceId || !fileId) {
            return;
          }

          const userId =
            socket.user._id.toString();

          socket
            .to(workspaceId)
            .emit("typing-stopped", {
              userId,
              fileId,
            });

          console.log(
            `🛑 User ${userId} stopped typing in workspace ${workspaceId}`
          );
        } catch (error) {
          console.error(
            "Typing Stop Error:",
            error.message
          );
        }
      }
    );

    /**
     * =====================================================
     * LIVE CODE SYNCHRONIZATION
     * =====================================================
     */
    socket.on(
      "code-change",
      ({ workspaceId, fileId, content }) => {
        try {
          if (
            !workspaceId ||
            !fileId ||
            content === undefined
          ) {
            return socket.emit("socket-error", {
              message:
                "Workspace ID, file ID and content are required",
            });
          }

          const userId =
            socket.user._id.toString();

          /**
           * Send code change to everyone
           * except the sender.
           */
          socket
            .to(workspaceId)
            .emit("code-updated", {
              fileId,
              content,
              updatedBy: userId,
              timestamp: new Date(),
            });

          /**
           * Clear previous auto-save timer
           */
          if (saveTimers.has(fileId)) {
            clearTimeout(
              saveTimers.get(fileId)
            );
          }

          /**
           * Save after 2 seconds of inactivity
           */
          const timer = setTimeout(async () => {
            try {
              await File.findByIdAndUpdate(
                fileId,
                {
                  content,
                }
              );

              console.log(
                `💾 Auto Saved File: ${fileId}`
              );
            } catch (error) {
              console.error(
                "Auto Save Error:",
                error.message
              );
            }

            saveTimers.delete(fileId);
          }, 2000);

          saveTimers.set(fileId, timer);

          console.log(
            `📝 Code changed by ${userId}`
          );
        } catch (error) {
          console.error(
            "Code Change Error:",
            error.message
          );
        }
      }
    );

    /**
     * =====================================================
     * CURSOR POSITION
     * =====================================================
     */
    socket.on(
      "cursor-move",
      ({ workspaceId, fileId, position }) => {
        try {
          if (
            !workspaceId ||
            !fileId ||
            !position
          ) {
            return;
          }

          const userId =
            socket.user._id.toString();

          socket
            .to(workspaceId)
            .emit("cursor-updated", {
              userId,
              fileId,
              position,
              timestamp: new Date(),
            });

          console.log(
            `🖱️ User ${userId} moved cursor in workspace ${workspaceId}`
          );
        } catch (error) {
          console.error(
            "Cursor Move Error:",
            error.message
          );
        }
      }
    );

    /**
     * =====================================================
     * DISCONNECT
     * =====================================================
     */
    socket.on("disconnect", (reason) => {
      try {
        const userData =
          onlineUsers.get(socket.id);

        /**
         * Socket may disconnect before
         * joining a workspace.
         */
        if (!userData) {
          console.log(
            `❌ Socket Disconnected: ${socket.id}`
          );

          console.log(`Reason: ${reason}`);

          return;
        }

        const {
          userId,
          workspaceId,
        } = userData;

        /**
         * Check if same user still has
         * another tab/socket in workspace.
         */
        const hasOtherConnection =
          userHasOtherConnectionInWorkspace(
            userId,
            workspaceId,
            socket.id
          );

        /**
         * Remove disconnected socket
         */
        onlineUsers.delete(socket.id);

        console.log(
          `❌ Socket Disconnected: ${socket.id}`
        );

        console.log(
          `User: ${userId}`
        );

        console.log(
          `Workspace: ${workspaceId}`
        );

        console.log(
          `Reason: ${reason}`
        );

        /**
         * Another browser tab is still connected.
         *
         * Therefore the user is STILL online.
         */
        if (hasOtherConnection) {
          console.log(
            `🟢 User ${userId} still has another connection`
          );

          return;
        }

        /**
         * User has completely left
         * the workspace.
         */
        const remainingUsers =
          getWorkspaceOnlineUsers(
            workspaceId
          );

        socket
          .to(workspaceId)
          .emit("user-left", {
            userId,
            onlineUsers: remainingUsers,
          });

        console.log(
          `⚪ User ${userId} went offline in workspace ${workspaceId}`
        );
      } catch (error) {
        console.error(
          "Disconnect Error:",
          error.message
        );
      }
    });
  });
};

module.exports = registerWorkspaceEvents;