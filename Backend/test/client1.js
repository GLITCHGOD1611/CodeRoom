const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
  auth: {
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNjc1YzMxNjQ4ZTk1YzA5MjMzODllNCIsImlhdCI6MTc4NjU0NjUwMCwiZXhwIjoxNzg3MTUxMzAwfQ.YW-UzAvg-f1k5U_Vi93y7P7rhTdOD-eswaxC3K0xAvY",
  },
});

const workspaceId = "6a68cd4c0f9397b7e011e0f3";
const fileId = "6a68eb510b206d345ea47fc2";

console.log("🚀 Starting Client 1...");

socket.on("connect", () => {
  console.log("✅ Client 1 Connected");
  console.log("Socket ID:", socket.id);

  socket.emit("join-workspace", {
    workspaceId,
  });

  console.log("🏠 Joined workspace");

  // Uncomment when testing typing

  /*
  setTimeout(() => {
    console.log("⌨️ Client 1 started typing...");

    socket.emit("typing-start", {
      workspaceId,
      fileId,
    });
  }, 5000);

  setTimeout(() => {
    console.log("🛑 Client 1 stopped typing...");

    socket.emit("typing-stop", {
      workspaceId,
      fileId,
    });
  }, 10000);
  */
});

socket.on("connect_error", (error) => {
  console.log("❌ Connection Error:");
  console.log(error.message);
});

socket.on("online-users", (data) => {
  console.log("🟢 Current Online Users");
  console.log(data);
});

socket.on("user-joined", (data) => {
  console.log("👤 User Joined");
  console.log(data);
});

socket.on("workspace-message", (data) => {
  console.log("💬 Message");
  console.log(data);
});

socket.on("code-updated", (data) => {
  console.log("📝 Code Updated");
  console.log(data);
});

socket.on("cursor-updated", (data) => {
  console.log("🖱️ Cursor Updated");
  console.log(data);
});

socket.on("typing-started", (data) => {
  console.log("⌨️ Someone is typing");
  console.log(data);
});

socket.on("typing-stopped", (data) => {
  console.log("🛑 Someone stopped typing");
  console.log(data);
});

socket.on("user-left", (data) => {
  console.log("❌ User Left");
  console.log(data);
});

socket.on("disconnect", (reason) => {
  console.log("❌ Disconnected:", reason);
});