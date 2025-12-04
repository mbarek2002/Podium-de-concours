// Socket service to avoid circular dependencies
let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const getIO = () => {
  return ioInstance;
};

export const broadcastTeamUpdate = (event, data) => {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
};

