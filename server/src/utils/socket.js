let ioInstance;

export const setSocketServer = (io) => {
  ioInstance = io;
};

export const getSocketServer = () => ioInstance;

export const emitMarketplaceUpdate = (event, payload) => {
  if (ioInstance) {
    ioInstance.to('marketplace').emit(event, payload);
  }
};
