const registerAccountsIPC = require("./test.ipc.js");

function registerIPC(ipcMain) {
  registerTestIPC(ipcMain);
}

module.exports = registerIPC;
