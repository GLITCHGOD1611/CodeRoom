const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
  auth: {
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNjc1YzMxNjQ4ZTk1YzA5MjMzODllNCIsImlhdCI6MTc4NTU5NjUzOSwiZXhwIjoxNzg2MjAxMzM5fQ.SP5BvzQWBoOGJtWBJ--I2t1UsGLCiyNQA3UfzZMd5fI",
  },
});

socket.on("connect", () => {
  console.log("✅ Client 1 Connected");
  console.log("Socket ID:", socket.id);

  socket.emit("join-workspace", {
    workspaceId: "6a68cd4c0f9397b7e011e0f3",
  });

  setTimeout(() => {
    socket.emit("workspace-message", {
      workspaceId: "6a68cd4c0f9397b7e011e0f3",
      message: "Hello from Client 1",
    });

    socket.emit("code-change", {
      workspaceId: "6a68cd4c0f9397b7e011e0f3",
      fileId: "6a68eb510b206d345ea47fc2",
      content: "console.log('Hello From Client 1');",
    });
  }, 10000);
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

socket.on("user-left", (data) => {
  console.log("❌ User Left");
  console.log(data);
});

socket.on("disconnect", () => {
  console.log("Disconnected");
});