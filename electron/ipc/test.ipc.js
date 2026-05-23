
function registerTestIPC(ipcMain) {

    // GET ALL
    ipcMain.handle("test:get", () => {
        return "Hello from the main process!";
    });

}

module.exports = registerTestIPC;
