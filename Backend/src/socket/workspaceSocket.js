const File = require("../models/File");

const {
  checkWorkspaceMembership,
  checkFileAccess,
} = require("../middleware/socketWorkspaceAuth");

const {
  validateWorkspaceId,
  validateFileId,
  validateMessage,
  validateContent,
  validatePosition,
} = require("../utils/socketValidator");

const {
  checkRateLimit,
  removeSocketRateLimit,
} = require("../utils/socketRateLimiter");

/*
|--------------------------------------------------------------------------
| In-Memory State
|--------------------------------------------------------------------------
*/

// socketId -> { userId, workspaceId }
const onlineUsers = new Map();

// fileId -> timeout
const saveTimers = new Map();

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const getWorkspaceOnlineUsers = (workspaceId) => {
  const uniqueUsers = new Map();

  for (const userData of onlineUsers.values()) {
    if (userData.workspaceId === workspaceId) {
      uniqueUsers.set(userData.userId, {
        userId: userData.userId,
      });
    }
  }

  return Array.from(uniqueUsers.values());
};

const userHasOtherConnectionInWorkspace = (
  userId,
  workspaceId
) => {
  for (const userData of onlineUsers.values()) {
    if (
      userData.userId === userId &&
      userData.workspaceId === workspaceId
    ) {
      return true;
    }
  }

  return false;
};

const sendSocketError = (
  socket,
  event,
  message
) => {
  socket.emit("socket-error", {
    event,
    message,
  });
};

const checkEventRateLimit = (
  socket,
  eventName
) => {
  const result = checkRateLimit(
    socket.id,
    eventName
  );

  if (!result.allowed) {
    sendSocketError(
      socket,
      eventName,
      "Too many requests. Please slow down."
    );

    return false;
  }

  return true;
};

/*
|--------------------------------------------------------------------------
| Register Workspace Events
|--------------------------------------------------------------------------
*/

const registerWorkspaceEvents = (io) => {
  io.on("connection", (socket) => {
    console.log(
      `✅ User Connected: ${socket.id}`
    );

    /*
    |--------------------------------------------------------------------------
    | JOIN WORKSPACE
    |--------------------------------------------------------------------------
    */

    socket.on(
      "join-workspace",
      async ({ workspaceId }) => {
        try {
          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          await checkWorkspaceMembership(
            socket,
            workspaceId
          );

          const userId =
            socket.user._id.toString();

          socket.join(workspaceId);

          onlineUsers.set(
            socket.id,
            {
              userId,
              workspaceId,
            }
          );

          const users =
            getWorkspaceOnlineUsers(
              workspaceId
            );

          socket.emit(
            "online-users",
            {
              workspaceId,
              onlineUsers: users,
            }
          );

          socket
            .to(workspaceId)
            .emit("user-joined", {
              userId,
              onlineUsers: users,
            });

          console.log(
            `🏠 User ${userId} joined workspace ${workspaceId}`
          );
        } catch (error) {
          console.error(
            "❌ Join Workspace Error:",
            error.message
          );

          sendSocketError(
            socket,
            "join-workspace",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | LEAVE WORKSPACE
    |--------------------------------------------------------------------------
    */

    socket.on(
      "leave-workspace",
      async ({ workspaceId }) => {
        try {
          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          await checkWorkspaceMembership(
            socket,
            workspaceId
          );

          const userId =
            socket.user._id.toString();

          socket.leave(workspaceId);

          onlineUsers.delete(
            socket.id
          );

          const stillOnline =
            userHasOtherConnectionInWorkspace(
              userId,
              workspaceId
            );

          if (!stillOnline) {
            const users =
              getWorkspaceOnlineUsers(
                workspaceId
              );

            socket
              .to(workspaceId)
              .emit("user-left", {
                userId,
                onlineUsers:
                  users,
              });
          }

          console.log(
            `🚪 User ${userId} left workspace ${workspaceId}`
          );

          /*
          | IMPORTANT:
          | Do NOT clear pending
          | auto-save timers here.
          */
        } catch (error) {
          console.error(
            "❌ Leave Workspace Error:",
            error.message
          );

          sendSocketError(
            socket,
            "leave-workspace",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | WORKSPACE CHAT
    |--------------------------------------------------------------------------
    */

    socket.on(
      "workspace-message",
      async ({
        workspaceId,
        message,
      }) => {
        try {
          if (
            !checkEventRateLimit(
              socket,
              "workspace-message"
            )
          ) {
            return;
          }

          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          if (
            !validateMessage(message)
          ) {
            throw new Error(
              "Invalid message"
            );
          }

          await checkWorkspaceMembership(
            socket,
            workspaceId
          );

          io.to(workspaceId).emit(
            "workspace-message",
            {
              sender:
                socket.user.username,

              userId:
                socket.user._id.toString(),

              message:
                message.trim(),

              timestamp:
                new Date(),
            }
          );
        } catch (error) {
          console.error(
            "❌ Workspace Message Error:",
            error.message
          );

          sendSocketError(
            socket,
            "workspace-message",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | TYPING START
    |--------------------------------------------------------------------------
    */

    socket.on(
      "typing-start",
      async ({
        workspaceId,
        fileId,
      }) => {
        try {
          if (
            !checkEventRateLimit(
              socket,
              "typing-start"
            )
          ) {
            return;
          }

          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          if (
            !validateFileId(
              fileId
            )
          ) {
            throw new Error(
              "Invalid file ID"
            );
          }

          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const userId =
            socket.user._id.toString();

          socket
            .to(workspaceId)
            .emit(
              "typing-started",
              {
                userId,
                fileId,
              }
            );
        } catch (error) {
          sendSocketError(
            socket,
            "typing-start",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | TYPING STOP
    |--------------------------------------------------------------------------
    */

    socket.on(
      "typing-stop",
      async ({
        workspaceId,
        fileId,
      }) => {
        try {
          if (
            !checkEventRateLimit(
              socket,
              "typing-stop"
            )
          ) {
            return;
          }

          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          if (
            !validateFileId(
              fileId
            )
          ) {
            throw new Error(
              "Invalid file ID"
            );
          }

          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          const userId =
            socket.user._id.toString();

          socket
            .to(workspaceId)
            .emit(
              "typing-stopped",
              {
                userId,
                fileId,
              }
            );
        } catch (error) {
          sendSocketError(
            socket,
            "typing-stop",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | CODE CHANGE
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
          | Rate Limit
          */

          if (
            !checkEventRateLimit(
              socket,
              "code-change"
            )
          ) {
            return;
          }

          /*
          | Validation
          */

          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          if (
            !validateFileId(
              fileId
            )
          ) {
            throw new Error(
              "Invalid file ID"
            );
          }

          if (
            !validateContent(
              content
            )
          ) {
            throw new Error(
              "Invalid code content"
            );
          }

          if (
            version === undefined ||
            !Number.isInteger(
              version
            ) ||
            version < 0
          ) {
            throw new Error(
              "Invalid file version"
            );
          }

          /*
          | Authorization
          */

          const file =
            await checkFileAccess(
              socket,
              workspaceId,
              fileId
            );

          const currentVersion =
            file.version ?? 0;

          /*
          |--------------------------------------------------------------------------
          | VERSION CONFLICT
          |--------------------------------------------------------------------------
          */

          if (
            version !==
            currentVersion
          ) {
            socket.emit(
              "code-conflict",
              {
                fileId,

                serverVersion:
                  currentVersion,

                serverContent:
                  file.content,

                message:
                  "Your file version is outdated.",
              }
            );

            console.log(
              `⚠️ Version conflict for ${fileId}`
            );

            return;
          }

          /*
          |--------------------------------------------------------------------------
          | LIVE BROADCAST
          |--------------------------------------------------------------------------
          */

          socket
            .to(workspaceId)
            .emit(
              "code-updated",
              {
                fileId,

                content,

                version:
                  currentVersion,

                updatedBy:
                  socket.user._id.toString(),

                timestamp:
                  new Date(),
              }
            );

          /*
          |--------------------------------------------------------------------------
          | AUTO SAVE DEBOUNCE
          |--------------------------------------------------------------------------
          |
          | One timer per file.
          |
          */

          const timerKey =
            fileId;

          /*
          | Reset existing timer
          */

          if (
            saveTimers.has(
              timerKey
            )
          ) {
            clearTimeout(
              saveTimers.get(
                timerKey
              )
            );

            saveTimers.delete(
              timerKey
            );

            console.log(
              `🔄 Auto-save timer reset: ${fileId}`
            );
          }

          /*
          | Create new timer
          */

          const timer =
            setTimeout(
              async () => {
                try {
                  /*
                  | Atomic version-safe save
                  */

                  const updatedFile =
                    await File.findOneAndUpdate(
                      {
                        _id:
                          fileId,

                        workspace:
                          workspaceId,

                        version:
                          currentVersion,
                      },

                      {
                        $set: {
                          content,

                          updatedBy:
                            socket.user._id,
                        },

                        $inc: {
                          version:
                            1,
                        },
                      },

                      {
                        new: true,
                      }
                    );

                  /*
                  |--------------------------------------------------------------------------
                  | AUTO-SAVE CONFLICT
                  |--------------------------------------------------------------------------
                  */

                  if (
                    !updatedFile
                  ) {
                    const latestFile =
                      await File.findOne(
                        {
                          _id:
                            fileId,

                          workspace:
                            workspaceId,
                        }
                      ).select(
                        "content version"
                      );

                    console.log(
                      `⚠️ Auto-save conflict: ${fileId}`
                    );

                    /*
                    | This emits only if
                    | socket is still connected.
                    */

                    if (
                      socket.connected
                    ) {
                      socket.emit(
                        "code-conflict",
                        {
                          fileId,

                          serverVersion:
                            latestFile
                              ?.version ??
                            0,

                          serverContent:
                            latestFile
                              ?.content ??
                            "",

                          message:
                            "File was modified by another user.",
                        }
                      );
                    }

                    return;
                  }

                  /*
                  |--------------------------------------------------------------------------
                  | SAVE SUCCESS
                  |--------------------------------------------------------------------------
                  */

                  console.log(
                    `💾 File Saved: ${fileId} | Version: ${updatedFile.version}`
                  );

                  io.to(
                    workspaceId
                  ).emit(
                    "file-saved",
                    {
                      fileId,

                      version:
                        updatedFile.version,

                      content:
                        updatedFile.content,

                      updatedBy:
                        socket.user._id.toString(),

                      timestamp:
                        new Date(),
                    }
                  );
                } catch (error) {
                  console.error(
                    "❌ Auto Save Error:",
                    error.message
                  );

                  if (
                    socket.connected
                  ) {
                    sendSocketError(
                      socket,
                      "code-change",
                      "Failed to save file"
                    );
                  }
                } finally {
                  /*
                  |--------------------------------------------------------------------------
                  | SAFE TIMER CLEANUP
                  |--------------------------------------------------------------------------
                  |
                  | Only delete the timer
                  | if this callback is still
                  | the current timer for file.
                  |
                  */

                  if (
                    saveTimers.get(
                      timerKey
                    ) === timer
                  ) {
                    saveTimers.delete(
                      timerKey
                    );
                  }

                  console.log(
                    `🧹 Auto-save timer cleaned: ${fileId}`
                  );
                }
              },
              2000
            );

          saveTimers.set(
            timerKey,
            timer
          );
        } catch (error) {
          console.error(
            "❌ Code Change Error:",
            error.message
          );

          sendSocketError(
            socket,
            "code-change",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | CURSOR MOVE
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
          if (
            !checkEventRateLimit(
              socket,
              "cursor-move"
            )
          ) {
            return;
          }

          if (
            !validateWorkspaceId(
              workspaceId
            )
          ) {
            throw new Error(
              "Invalid workspace ID"
            );
          }

          if (
            !validateFileId(
              fileId
            )
          ) {
            throw new Error(
              "Invalid file ID"
            );
          }

          if (
            !validatePosition(
              position
            )
          ) {
            throw new Error(
              "Invalid cursor position"
            );
          }

          await checkFileAccess(
            socket,
            workspaceId,
            fileId
          );

          socket
            .to(workspaceId)
            .emit(
              "cursor-updated",
              {
                userId:
                  socket.user._id.toString(),

                fileId,

                position,

                timestamp:
                  new Date(),
              }
            );
        } catch (error) {
          sendSocketError(
            socket,
            "cursor-move",
            error.message
          );
        }
      }
    );

    /*
    |--------------------------------------------------------------------------
    | DISCONNECT
    |--------------------------------------------------------------------------
    */

    socket.on(
      "disconnect",
      (reason) => {
        /*
        |--------------------------------------------------------------------------
        | Rate Limit Cleanup
        |--------------------------------------------------------------------------
        */

        removeSocketRateLimit(
          socket.id
        );

        /*
        |--------------------------------------------------------------------------
        | Presence Cleanup
        |--------------------------------------------------------------------------
        */

        const userData =
          onlineUsers.get(
            socket.id
          );

        if (userData) {
          const {
            userId,
            workspaceId,
          } = userData;

          onlineUsers.delete(
            socket.id
          );

          const stillOnline =
            userHasOtherConnectionInWorkspace(
              userId,
              workspaceId
            );

          /*
          | If another tab/socket
          | is connected, user is
          | still online.
          */

          if (!stillOnline) {
            const users =
              getWorkspaceOnlineUsers(
                workspaceId
              );

            socket
              .to(workspaceId)
              .emit(
                "user-left",
                {
                  userId,
                  onlineUsers:
                    users,
                }
              );

            console.log(
              `⚪ User ${userId} went offline`
            );
          } else {
            console.log(
              `🟢 User ${userId} still has another connection`
            );
          }
        }

        /*
        |--------------------------------------------------------------------------
        | IMPORTANT
        |--------------------------------------------------------------------------
        |
        | DO NOT CLEAR saveTimers HERE.
        |
        | Pending auto-save must finish
        | even if user disconnects.
        |
        */

        console.log(
          `❌ Socket Disconnected: ${socket.id}`
        );

        console.log(
          `Reason: ${reason}`
        );
      }
    );
  });
};

module.exports =
  registerWorkspaceEvents;