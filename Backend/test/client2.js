const { io } = require("socket.io-client");

const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNjc1YzMxNjQ4ZTk1YzA5MjMzODllNCIsImlhdCI6MTc4NzQwMDAzOCwiZXhwIjoxNzg4MDA0ODM4fQ.plH2WNsQ-T-LBuZhPeZcSi3r_a8ZNuGcANtWAwj48Fc";

const WORKSPACE_ID =
  "6a68cd4c0f9397b7e011e0f3";

const FILE_ID =
  "6a68eb510b206d345ea47fc2";

const socket = io("http://localhost:5000", {
  auth: {
    token: TOKEN,
  },
});

console.log("🚀 Starting Client 2...");

/*
|--------------------------------------------------------------------------
| CONNECT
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
| ONLINE USERS
|--------------------------------------------------------------------------
*/

socket.on("online-users", (data) => {
  console.log("\n🟢 Current Online Users");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| USER JOINED
|--------------------------------------------------------------------------
*/

socket.on("user-joined", (data) => {
  console.log("\n👤 User Joined");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| USER LEFT
|--------------------------------------------------------------------------
*/

socket.on("user-left", (data) => {
  console.log("\n❌ User Left");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| CODE UPDATED
|--------------------------------------------------------------------------
*/

socket.on("code-updated", (data) => {
  console.log("\n📝 Code Updated");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| FILE SAVED
|--------------------------------------------------------------------------
*/

socket.on("file-saved", (data) => {
  console.log("\n💾 File Saved");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| CODE CONFLICT
|--------------------------------------------------------------------------
*/

socket.on("code-conflict", (data) => {
  console.log("\n⚠️ CODE CONFLICT");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| TYPING STARTED
|--------------------------------------------------------------------------
*/

socket.on("typing-started", (data) => {
  console.log("\n⌨️ Someone Started Typing");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| TYPING STOPPED
|--------------------------------------------------------------------------
*/

socket.on("typing-stopped", (data) => {
  console.log("\n🛑 Someone Stopped Typing");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| CURSOR
|--------------------------------------------------------------------------
*/

socket.on("cursor-updated", (data) => {
  console.log("\n🖱️ Cursor Updated");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| CHAT
|--------------------------------------------------------------------------
*/

socket.on("workspace-message", (data) => {
  console.log("\n💬 Workspace Message");
  console.log(data);
});

/*
|--------------------------------------------------------------------------
| SOCKET ERROR
|--------------------------------------------------------------------------
*/

socket.on("socket-error", (data) => {
  console.log("\n🚨 SOCKET ERROR");
  console.log("Event:", data.event);
  console.log("Message:", data.message);
});

/*
|--------------------------------------------------------------------------
| CONNECTION ERROR
|--------------------------------------------------------------------------
*/

socket.on("connect_error", (error) => {
  console.log("\n❌ Connection Error");
  console.log(error.message);
});

/*
|--------------------------------------------------------------------------
| DISCONNECT
|--------------------------------------------------------------------------
*/

socket.on("disconnect", (reason) => {
  console.log("\n❌ Client 2 Disconnected");
  console.log("Reason:", reason);
});

/*
|--------------------------------------------------------------------------
| TEST COMMANDS
|--------------------------------------------------------------------------
|
| Type these commands in Client 2 terminal:
|
| chat
| type
| stop
| code
| cursor
| leave
| exit
|
|--------------------------------------------------------------------------
*/

process.stdin.setEncoding("utf8");

process.stdin.on("data", (input) => {
  const command = input.trim();

  /*
  | CHAT
  */

  if (command === "chat") {
    socket.emit("workspace-message", {
      workspaceId: WORKSPACE_ID,
      message: "Hello from Client 2!",
    });

    console.log("💬 Message sent");
  }

  /*
  | TYPING START
  */

  else if (command === "type") {
    socket.emit("typing-start", {
      workspaceId: WORKSPACE_ID,
      fileId: FILE_ID,
    });

    console.log("⌨️ Typing started");
  }

  /*
  | TYPING STOP
  */

  else if (command === "stop") {
    socket.emit("typing-stop", {
      workspaceId: WORKSPACE_ID,
      fileId: FILE_ID,
    });

    console.log("🛑 Typing stopped");
  }

  /*
  | CODE CHANGE
  */

  else if (command === "code") {
    socket.emit("code-change", {
      workspaceId: WORKSPACE_ID,
      fileId: FILE_ID,
      content:
        "console.log('Hello from Client 2');",
      version: 0,
    });

    console.log("📝 Code change sent");
  }

  /*
  | CURSOR
  */

  else if (command === "cursor") {
    socket.emit("cursor-move", {
      workspaceId: WORKSPACE_ID,
      fileId: FILE_ID,
      position: {
        lineNumber: 20,
        column: 10,
      },
    });

    console.log("🖱️ Cursor position sent");
  }

  /*
  | LEAVE
  */

  else if (command === "leave") {
    socket.emit("leave-workspace", {
      workspaceId: WORKSPACE_ID,
    });

    console.log("🚪 Left workspace");
  }

  /*
  | EXIT
  */

  else if (command === "exit") {
    socket.disconnect();
    process.exit(0);
  }

  /*
  | HELP
  */

  else if (command === "help") {
    console.log(`
Available commands:

chat    → Send workspace message
type    → Start typing
stop    → Stop typing
code    → Send code change
cursor  → Send cursor position
leave   → Leave workspace
exit    → Disconnect
`);
  }

  /*
  | UNKNOWN
  */

  else {
    console.log(
      "❓ Unknown command. Type 'help'."
    );
  }
});