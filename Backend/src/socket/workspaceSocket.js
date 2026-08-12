const File = require("../models/File");

const {
  checkWorkspaceMembership,
  checkFileAccess,
} = require("../middleware/socketWorkspaceAuth");

/*
|--------------------------------------------------------------------------
| Online Users
|--------------------------------------------------------------------------
*/

const onlineUsers = new Map();

/*
|--------------------------------------------------------------------------
| Auto Save Timers
|--------------------------------------------------------------------------
*/

const saveTimers = new Map();

/*
|--------------------------------------------------------------------------
| Get Online Users
|--------------------------------------------------------------------------
*/

const getWorkspaceOnlineUsers = (workspaceId) => {
  const users = [];

  for (const [socketId, userData] of onlineUsers.entries()) {
    if (userData.workspaceId === workspaceId) {
      users.push({
        socketId,
        userId: userData.userId,
      });
    }
  }

  return users;
};

/*
|--------------------------------------------------------------------------
| Register Workspace Socket Events
|--------------------------------------------------------------------------
*/

const registerWorkspaceEvents = (io) => {
  io.on("connection", (socket) => {
    console.log(`✅ User Connected: ${socket.id}`);

    /*
    |--------------------------------------------------------------------------
    | Join Workspace
    |--------------------------------------------------------------------------
    */

    socket.on("join-workspace", async ({ workspaceId }) => {
      try {
        await checkWorkspaceMembership(
          socket,
          workspaceId
        );

        const userId = socket.user._id.toString();

        socket.join(workspaceId);

        onlineUsers.set(socket.id, {
          userId,
          workspaceId,
        });

        console.log(
          `🏠 User ${userId} joined workspace ${workspaceId}`
        );

        const users =
          getWorkspaceOnlineUsers(workspaceId);

        /*
        | Send to everyone except sender
        */

        socket.to(workspaceId).emit("user-joined", {
          userId,
          onlineUsers: users,
        });

        /*
        | Send current users to sender
        */

        socket.emit("online-users", {
          workspaceId,
          onlineUsers: users,
        });

      } catch (error) {
        console.error(
          "Join Workspace Error:",
          error.message
        );

        socket.emit("socket-error", {
          event: "join-workspace",
          message: error.message,
        });
      }
    });

    /*
    |--------------------------------------------------------------------------
    | Leave Workspace
    |--------------------------------------------------------------------------
    */

    socket.on("leave-workspace", async ({ workspaceId }) => {
      try {
        await checkWorkspaceMembership(
          socket,
          workspaceId
        );

        const userId = socket.user._id.toString();

        socket.leave(workspaceId);

        onlineUsers.delete(socket.id);

        const users =
          getWorkspaceOnlineUsers(workspaceId);

        io.to(workspaceId).emit("user-left", {
          userId,
          onlineUsers: users,
        });

        console.log(
          `🚪 User ${userId} left workspace ${workspaceId}`
        );

      } catch (error) {
        socket.emit("socket-error", {
          event: "leave-workspace",
          message: error.message,
        });
      }
    });

    /*
    |--------------------------------------------------------------------------
    | Workspace Chat
    |--------------------------------------------------------------------------
    */

    socket.on(
      "workspace-message",
      async ({ workspaceId, message }) => {
        try {
          await checkWorkspaceMembership(
            socket,
            workspaceId
          );

          if (!message || !message.trim()) {
            return;
          }

          io.to(workspaceId).emit(
            "workspace-message",
            {
              sender: socket.user.username,
              userId: socket.user._id,
              message: message.trim(),
              timestamp: new Date(),
            }
          );

        } catch (error) {
          socket.emit("socket-error", {
            event: "workspace-message",
            message: error.message,
          });
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | Typing Started
    |--------------------------------------------------------------------------
    */

    socket.on(
      "typing-start",
      async ({ workspaceId, fileId }) => {
        try {
          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const userId =
            socket.user._id.toString();

          socket.to(workspaceId).emit(
            "typing-started",
            {
              userId,
              fileId,
            }
          );

        } catch (error) {
          socket.emit("socket-error", {
            event: "typing-start",
            message: error.message,
          });
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | Typing Stopped
    |--------------------------------------------------------------------------
    */

    socket.on(
      "typing-stop",
      async ({ workspaceId, fileId }) => {
        try {
          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const userId =
            socket.user._id.toString();

          socket.to(workspaceId).emit(
            "typing-stopped",
            {
              userId,
              fileId,
            }
          );

        } catch (error) {
          socket.emit("socket-error", {
            event: "typing-stop",
            message: error.message,
          });
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | Code Change
    |--------------------------------------------------------------------------
    */

    socket.on(
      "code-change",
      async ({
        workspaceId,
        fileId,
        content,
        version,
      }) => {
        try {
          /*
          | Check workspace + file access
          */

          const file = await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const currentVersion =
            file.version || 0;

          /*
          |--------------------------------------------------------------------------
          | Version Conflict Check
          |--------------------------------------------------------------------------
          */

          if (
            version !== undefined &&
            version !== currentVersion
          ) {
            socket.emit("code-conflict", {
              fileId,
              serverVersion: currentVersion,
              serverContent: file.content,
            });

            console.log(
              `⚠️ Version conflict for file ${fileId}`
            );

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | Broadcast Code Change
          |--------------------------------------------------------------------------
          */

          socket.to(workspaceId).emit(
            "code-updated",
            {
              fileId,
              content,
              version: currentVersion,
              updatedBy: socket.user._id,
              timestamp: new Date(),
            }
          );

          /*
          |--------------------------------------------------------------------------
          | Cancel Previous Save Timer
          |--------------------------------------------------------------------------
          */

          const timerKey = `${socket.user._id}_${fileId}`;

          if (saveTimers.has(timerKey)) {
            clearTimeout(
              saveTimers.get(timerKey)
            );
          }

          /*
          |--------------------------------------------------------------------------
          | Auto Save After 2 Seconds
          |--------------------------------------------------------------------------
          */

          const timer = setTimeout(
            async () => {
              try {
                const updatedFile =
                  await File.findOneAndUpdate(
                    {
                      _id: fileId,
                      workspace: workspaceId,
                      version: currentVersion,
                    },
                    {
                      $set: {
                        content,
                        updatedBy:
                          socket.user._id,
                      },
                      $inc: {
                        version: 1,
                      },
                    },
                    {
                      new: true,
                    }
                  );

                /*
                |--------------------------------------------------------------------------
                | Save Conflict
                |--------------------------------------------------------------------------
                */

                if (!updatedFile) {
                  const latestFile =
                    await File.findOne({
                      _id: fileId,
                      workspace: workspaceId,
                    });

                  socket.emit(
                    "code-conflict",
                    {
                      fileId,
                      serverVersion:
                        latestFile?.version || 0,
                      serverContent:
                        latestFile?.content || "",
                    }
                  );

                  console.log(
                    `⚠️ Auto-save conflict: ${fileId}`
                  );

                  return;
                }

                /*
                |--------------------------------------------------------------------------
                | Save Successful
                |--------------------------------------------------------------------------
                */

                io.to(workspaceId).emit(
                  "file-saved",
                  {
                    fileId,
                    version:
                      updatedFile.version,
                    updatedBy:
                      socket.user._id,
                    timestamp: new Date(),
                  }
                );

                console.log(
                  `💾 File Saved: ${fileId} | Version: ${updatedFile.version}`
                );

              } catch (error) {
                console.error(
                  "❌ Auto Save Error:",
                  error.message
                );

                socket.emit("socket-error", {
                  event: "code-change",
                  message:
                    "Failed to save file",
                });
              }

              saveTimers.delete(timerKey);
            },
            2000
          );

          saveTimers.set(
            timerKey,
            timer
          );

        } catch (error) {
          console.error(
            "Code Change Error:",
            error.message
          );

          socket.emit("socket-error", {
            event: "code-change",
            message: error.message,
          });
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | Cursor Move
    |--------------------------------------------------------------------------
    */

    socket.on(
      "cursor-move",
      async ({
        workspaceId,
        fileId,
        position,
      }) => {
        try {
          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const userId =
            socket.user._id.toString();

          socket.to(workspaceId).emit(
            "cursor-updated",
            {
              userId,
              fileId,
              position,
              timestamp: new Date(),
            }
          );

        } catch (error) {
          socket.emit("socket-error", {
            event: "cursor-move",
            message: error.message,
          });
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | Disconnect
    |--------------------------------------------------------------------------
    */

    socket.on("disconnect", () => {
      const user =
        onlineUsers.get(socket.id);

      if (user) {
        onlineUsers.delete(socket.id);

        const users =
          getWorkspaceOnlineUsers(
            user.workspaceId
          );

        io.to(user.workspaceId).emit(
          "user-left",
          {
            userId: user.userId,
            onlineUsers: users,
          }
        );

        console.log(
          `👋 User ${user.userId} disconnected`
        );
      }

      console.log(
        `❌ Socket Disconnected: ${socket.id}`
      );
    });
  });
};

module.exports = registerWorkspaceEvents;