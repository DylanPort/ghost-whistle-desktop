const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // Node operations
  getNodeStatus: () => ipcRenderer.invoke('get-node-status'),
  startNode: (walletAddress) => ipcRenderer.invoke('start-node', walletAddress),
  stopNode: () => ipcRenderer.invoke('stop-node'),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  showFolder: () => ipcRenderer.invoke('show-folder'),
  
  // Listeners
  onNodeStatus: (callback) => {
    ipcRenderer.on('node-status', (event, status) => callback(status));
  },
  
  onNavigate: (callback) => {
    ipcRenderer.on('navigate-to', (event, route) => callback(route));
  },
  
  // App info
  version: '1.0.0',
  platform: process.platform
});

