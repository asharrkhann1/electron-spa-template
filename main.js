const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { initializeDatabase } = require('./configs/db.js');
const setupIpcTestHandlers = require('./handlers/test.js');
// const setupIpcTest2Handlers = require('./handlers/test2.js');


function createWindow() {
    const win = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    // Load the HTML file using absolute path
    const htmlPath = path.join(__dirname, 'index.html');
    win.loadFile(htmlPath);
}
app.whenReady().then(() => {
    initializeDatabase();
    createWindow();
    
    setupIpcTestHandlers(ipcMain);
    // setupIpcTest2Handlers(ipcMain);

});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
