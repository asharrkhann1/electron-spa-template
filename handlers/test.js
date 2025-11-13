
// Accounts handlers
const setupAccountsHandlers = (ipcMain) => {
    ipcMain.handle('test', async () => {
        return { success: true, data : 'demo data' }
    });
};

module.exports = setupAccountsHandlers;

