const { Server } = require("socket.io");
const socketAuth = require("./socketAuth");
const registerWorkspaceEvents = require('./workspaceSocket');

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:4200",
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    },
  });
  io.use(socketAuth);
  
    registerWorkspaceEvents(io);

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized.");
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};