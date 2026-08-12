const { io } = require("socket.io-client");

const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNjc1YzMxNjQ4ZTk1YzA5MjMzODllNCIsImlhdCI6MTc4NjU2MjY1OSwiZXhwIjoxNzg3MTY3NDU5fQ.SXl1cXZ1Kctm3kbzyDofhZCjRmp4qFv7N65S-TRfjGo";

const WORKSPACE_ID =
  "6a68cd4c0f9397b7e011e0f3";

const FILE_ID =
  "6a68eb510b206d345ea47fc2";

const socket = io(
  "http://localhost:5000",
  {
    auth: {
      token: TOKEN,
    },
  }
);

console.log("🚀 Starting Client 2...");

/*
|--------------------------------------------------------------------------
| Connected
|--------------------------------------------------------------------------
*/

socket.on("connect", () => {
  console.log("\n✅ Client 2 Connected");
  console.log("Socket ID:", socket.id);

  socket.emit("join-workspace", {
    workspaceId: WORKSPACE_ID,
  });

  console.log("🏠 Joining workspace...");
});

/*
|--------------------------------------------------------------------------
| Online Users
|--------------------------------------------------------------------------
*/

socket.on("online-users", (data) => {
  console.log("\n🟢 Current Online Users");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| User Joined
|--------------------------------------------------------------------------
*/

socket.on("user-joined", (data) => {
  console.log("\n👤 User Joined");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| User Left
|--------------------------------------------------------------------------
*/

socket.on("user-left", (data) => {
  console.log("\n❌ User Left");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Code Updated
|--------------------------------------------------------------------------
*/

socket.on("code-updated", (data) => {
  console.log("\n📝 Code Updated");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| File Saved
|--------------------------------------------------------------------------
*/

socket.on("file-saved", (data) => {
  console.log("\n💾 File Saved");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Code Conflict
|--------------------------------------------------------------------------
*/

socket.on("code-conflict", (data) => {
  console.log("\n⚠️⚠️ CODE CONFLICT ⚠️⚠️");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Typing
|--------------------------------------------------------------------------
*/

socket.on("typing-started", (data) => {
  console.log("\n⌨️ Someone Started Typing");
  console.log(data);
});

socket.on("typing-stopped", (data) => {
  console.log("\n🛑 Someone Stopped Typing");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Cursor
|--------------------------------------------------------------------------
*/

socket.on("cursor-updated", (data) => {
  console.log("\n🖱️ Cursor Updated");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Chat
|--------------------------------------------------------------------------
*/

socket.on("workspace-message", (data) => {
  console.log("\n💬 Workspace Message");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Socket Error
|--------------------------------------------------------------------------
*/

socket.on("socket-error", (data) => {
  console.log("\n🚨 SOCKET ERROR");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| Connection Error
|--------------------------------------------------------------------------
*/

socket.on("connect_error", (error) => {
  console.log("\n❌ Connection Error");
  console.log(error.message);
});

/*
|--------------------------------------------------------------------------
| Disconnect
|--------------------------------------------------------------------------
*/

socket.on("disconnect", (reason) => {
  console.log("\n❌ Client 2 Disconnected");
  console.log("Reason:", reason);
});