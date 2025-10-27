const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, nativeImage } = require('electron');
const path = require('path');
const { fork } = require('child_process');
const Store = require('electron-store');
const fs = require('fs');

// Disable GPU acceleration to fix GPU errors
app.disableHardwareAcceleration();

const store = new Store();

let mainWindow = null;
let tray = null;
let nodeServerProcess = null;
let nodeStatus = { active: false, uptime: 0, relays: 0 };

// Start the node server in a separate process
function startNodeServer() {
  console.log('🚀 Starting Ghost Whistle Node Server...');
  
  nodeServerProcess = fork(path.join(__dirname, 'node-server.js'), [], {
    stdio: ['pipe', 'pipe', 'pipe', 'ipc']
  });
  
  nodeServerProcess.on('message', (msg) => {
    console.log('📨 Message from node server:', msg);
    
    if (msg.type === 'status-update') {
      nodeStatus = { ...nodeStatus, ...msg.data };
      if (mainWindow) {
        mainWindow.webContents.send('node-status', nodeStatus);
      }
    }
    
    if (msg.type === 'node-started') {
      nodeStatus.active = true;
      updateTrayMenu();
    }
    
    if (msg.type === 'node-stopped') {
      nodeStatus.active = false;
      updateTrayMenu();
    }
  });
  
  nodeServerProcess.on('error', (err) => {
    console.error('❌ Node server error:', err);
  });
  
  nodeServerProcess.on('exit', (code) => {
    console.log(`Node server exited with code ${code}`);
    nodeStatus.active = false;
    updateTrayMenu();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#0F172A',
    show: false,
    frame: true,
    titleBarStyle: 'default'
  });

  // Load the UI
  mainWindow.loadFile(path.join(__dirname, 'ui', 'index.html'));

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Minimize to tray instead of closing
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      
      // Show notification
      if (Notification.isSupported()) {
        new Notification({
          title: 'Ghost Whistle Running',
          body: 'Application minimized to system tray. Your node continues running.',
          icon: path.join(__dirname, 'assets', 'icon.png')
        }).show();
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  try {
    // Try to load icon from assets folder
    let iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
    
    // If icon doesn't exist, create a simple placeholder
    if (!fs.existsSync(iconPath)) {
      console.log('⚠️ Tray icon not found, using default');
      // Create a simple 16x16 image in memory
      const image = nativeImage.createEmpty();
      tray = new Tray(image);
    } else {
      tray = new Tray(iconPath);
    }
    
    updateTrayMenu();
    
    tray.setToolTip('Ghost Whistle Desktop - Node Offline');
    
    tray.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
        }
      } else {
        createWindow();
      }
    });
  } catch (err) {
    console.error('⚠️ Could not create tray icon:', err.message);
    // Continue without tray icon - app will still work
  }
}

function updateTrayMenu() {
  if (!tray) return; // Skip if tray not available
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: `Ghost Whistle Desktop v1.0.0`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: nodeStatus.active ? '🟢 Node Active' : '⚫ Node Offline',
      enabled: false
    },
    {
      label: `⏱️ Uptime: ${Math.floor(nodeStatus.uptime / 3600)}h`,
      enabled: false,
      visible: nodeStatus.active
    },
    {
      label: `📡 Relays: ${nodeStatus.relays}`,
      enabled: false,
      visible: nodeStatus.active
    },
    { type: 'separator' },
    {
      label: 'Show Dashboard',
      click: () => {
        if (!mainWindow) createWindow();
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: nodeStatus.active ? 'Stop Node' : 'Start Node',
      click: () => {
        if (nodeServerProcess) {
          nodeServerProcess.send({ 
            type: 'toggle-node',
            wallet: store.get('wallet-address')
          });
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Settings',
      click: () => {
        if (!mainWindow) createWindow();
        mainWindow.show();
        mainWindow.webContents.send('navigate-to', 'settings');
      }
    },
    {
      label: 'Auto-start on Boot',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => {
        app.setLoginItemSettings({
          openAtLogin: item.checked
        });
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  
  tray.setContextMenu(contextMenu);
  
  // Update tooltip
  if (nodeStatus.active) {
    tray.setToolTip(`Ghost Whistle - Node Active (${nodeStatus.relays} relays)`);
  } else {
    tray.setToolTip('Ghost Whistle - Node Offline');
  }
}

// IPC Handlers
ipcMain.handle('get-node-status', async () => {
  return nodeStatus;
});

ipcMain.handle('start-node', async (event, walletAddress) => {
  if (nodeServerProcess) {
    store.set('wallet-address', walletAddress);
    nodeServerProcess.send({ 
      type: 'start-node',
      wallet: walletAddress 
    });
    return { success: true };
  }
  return { success: false, error: 'Node server not running' };
});

ipcMain.handle('stop-node', async () => {
  if (nodeServerProcess) {
    nodeServerProcess.send({ type: 'stop-node' });
    return { success: true };
  }
  return { success: false };
});

ipcMain.handle('get-settings', async () => {
  return {
    wallet: store.get('wallet-address', ''),
    autoStart: app.getLoginItemSettings().openAtLogin,
    minimizeToTray: store.get('minimize-to-tray', true),
    notifications: store.get('notifications', true)
  };
});

ipcMain.handle('save-settings', async (event, settings) => {
  if (settings.wallet) store.set('wallet-address', settings.wallet);
  if (settings.minimizeToTray !== undefined) store.set('minimize-to-tray', settings.minimizeToTray);
  if (settings.notifications !== undefined) store.set('notifications', settings.notifications);
  
  if (settings.autoStart !== undefined) {
    app.setLoginItemSettings({
      openAtLogin: settings.autoStart
    });
  }
  
  return { success: true };
});

ipcMain.handle('show-folder', async () => {
  const { shell } = require('electron');
  shell.openPath(app.getPath('userData'));
});

// App lifecycle
app.whenReady().then(() => {
  createWindow();
  createTray();
  startNodeServer();
  
  // Update tray menu every 30 seconds
  setInterval(updateTrayMenu, 30000);
});

app.on('window-all-closed', () => {
  // Don't quit on window close - keep running in tray
  // Only quit when explicitly requested
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  
  // Stop node server
  if (nodeServerProcess) {
    nodeServerProcess.send({ type: 'stop-node' });
    nodeServerProcess.kill();
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  dialog.showErrorBox('Error', `An error occurred: ${error.message}`);
});

