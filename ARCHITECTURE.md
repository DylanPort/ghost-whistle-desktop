# 🏗️ Ghost Whistle Desktop - Architecture

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER'S COMPUTER                             │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │              ELECTRON DESKTOP APPLICATION                   │   │
│  │                                                             │   │
│  │  ┌──────────────────────────────────────────────────────┐  │   │
│  │  │         Main Process (main.js)                       │  │   │
│  │  │  • Window Management (create/show/hide)              │  │   │
│  │  │  • System Tray Icon & Menu                          │  │   │
│  │  │  • IPC Communication Handler                        │  │   │
│  │  │  • Settings Storage (electron-store)                │  │   │
│  │  │  • Auto-start Configuration                         │  │   │
│  │  │  • Process Lifecycle Management                     │  │   │
│  │  └────────────────┬────────────────────────────────────┘  │   │
│  │                   │                                         │   │
│  │                   │ IPC (Inter-Process Communication)       │   │
│  │                   │                                         │   │
│  │  ┌────────────────▼────────────────────────────────────┐  │   │
│  │  │       Renderer Process (ui/index.html)             │  │   │
│  │  │  • React UI Components                             │  │   │
│  │  │  • Dashboard (Status, Stats, Controls)             │  │   │
│  │  │  • Settings Panel (Config, Toggles)                │  │   │
│  │  │  • Real-time Updates Display                       │  │   │
│  │  │  • User Input Handling                             │  │   │
│  │  └────────────────┬────────────────────────────────────┘  │   │
│  │                   │                                         │   │
│  │                   │ preload.js (Security Bridge)            │   │
│  │                   │                                         │   │
│  │  ┌────────────────▼────────────────────────────────────┐  │   │
│  │  │    Node Server Process (node-server.js)            │  │   │
│  │  │  • WebRTC Connection Management                    │  │   │
│  │  │  • SimplePeer Integration                          │  │   │
│  │  │  • Relay Request Processing                        │  │   │
│  │  │  • Stats Tracking & Reporting                      │  │   │
│  │  │  • Peer Discovery & Handshake                      │  │   │
│  │  │  • Data Transfer Handling                          │  │   │
│  │  └────────────────┬────────────────────────────────────┘  │   │
│  └───────────────────┼────────────────────────────────────────┘   │
│                      │                                             │
│                      │ WebSocket (WSS) Connection                  │
│                      │                                             │
└──────────────────────┼─────────────────────────────────────────────┘
                       │
                       │ Secure WebSocket (wss://)
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│               PRODUCTION NETWORK                                    │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │    Signaling Server (whitelspace.onrender.com)             │   │
│  │  • Node Registration                                       │   │
│  │  • Peer Discovery & Matching                              │   │
│  │  • WebRTC Signaling (Offer/Answer/ICE)                    │   │
│  │  • Relay Request Distribution                             │   │
│  │  • Network Coordination                                   │   │
│  │  • Node Health Monitoring                                 │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │              Other Privacy Nodes                           │   │
│  │  • Peer-to-peer WebRTC Connections                        │   │
│  │  • End-to-end Encrypted Data Relay                        │   │
│  │  • Distributed Privacy Network                            │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Main Process (main.js)

**Responsibilities:**
- Create and manage the application window
- Create and update system tray icon
- Handle IPC messages from renderer
- Spawn and manage node server process
- Persist user settings
- Manage application lifecycle

**Key Functions:**
```javascript
createWindow()         // Create main browser window
createTray()          // Create system tray icon
startNodeServer()     // Fork node-server.js process
updateTrayMenu()      // Update tray context menu
```

**IPC Handlers:**
- `get-node-status` → Returns current node status
- `start-node` → Starts the privacy node
- `stop-node` → Stops the privacy node
- `get-settings` → Retrieves saved settings
- `save-settings` → Persists user settings

---

### 2. Preload Script (preload.js)

**Purpose:** Security bridge between main and renderer processes

**Exposed APIs:**
```javascript
window.electron = {
  getNodeStatus()      // Get current status
  startNode(wallet)    // Start with wallet address
  stopNode()           // Stop node
  getSettings()        // Load settings
  saveSettings(data)   // Save settings
  onNodeStatus(cb)     // Listen for status updates
  onNavigate(cb)       // Listen for navigation events
}
```

**Security:** Uses `contextBridge` to safely expose only needed APIs

---

### 3. Renderer Process (ui/index.html)

**React Components:**

```jsx
<App>
  ├── <Header>           // Title, version, navigation
  ├── <Dashboard>        // Main view
  │   ├── <StatusBanner> // Active/offline status
  │   ├── <StatsGrid>    // 4 stat cards
  │   ├── <PerformanceChart>  // Future analytics
  │   └── <InfoPanel>    // Tips & help
  └── <Settings>         // Configuration view
      ├── <WalletInput>  // Wallet address field
      ├── <Toggles>      // Auto-start, minimize, etc.
      └── <SystemInfo>   // App info & data folder
```

**State Management:**
```javascript
nodeStatus = {
  active: boolean,     // Is node running?
  uptime: number,      // Seconds running
  relays: number,      // Total relays processed
  peers: number,       // Active connections
  dataTransferred: number  // Bytes transferred
}

settings = {
  wallet: string,      // Solana address
  autoStart: boolean,  // Launch on boot
  minimizeToTray: boolean,  // Background mode
  notifications: boolean    // Desktop alerts
}
```

---

### 4. Node Server (node-server.js)

**Child Process:** Runs in separate process, communicates via IPC

**Core Operations:**

```javascript
// Connect to signaling server
connectToSignalingServer()
  → WebSocket connection to production

// Register node on network
registerNode()
  → Send wallet, location, capabilities

// Handle relay requests
handleRelayRequest(request)
  → Process privacy relay
  → Update stats
  → Send result

// WebRTC peer management
handleWebRTCOffer(offer)
  → Create SimplePeer instance
  → Establish P2P connection
  → Set up data channels
```

**WebRTC Flow:**
```
1. Receive offer from signaling server
2. Create SimplePeer (initiator: false)
3. Signal back answer
4. Exchange ICE candidates
5. Connection established
6. Data channel ready
7. Relay data between peers
```

**Stats Tracking:**
```javascript
stats = {
  startTime: timestamp,
  totalRelays: count,
  dataTransferred: bytes,
  uptime: seconds
}

// Sent to main process every 5 seconds
```

---

## Data Flow Diagrams

### Starting a Node

```
User clicks "START NODE"
       ↓
Renderer → IPC → Main Process
       ↓
Main → IPC → Node Server Process
       ↓
Node Server → WebSocket → Signaling Server
       ↓
Signaling Server ← Registration
       ↓
Node Server ← Confirmation
       ↓
Main Process ← Status Update
       ↓
Renderer ← Status Update
       ↓
UI Updates: "ACTIVE" 🟢
```

### Processing a Relay

```
Remote Client → Signaling Server
       ↓
Signaling Server → WebSocket → Node Server
       ↓
Node Server: handleRelayRequest()
       ↓
SimplePeer: Relay encrypted data
       ↓
Node Server: Update stats
       ↓
Main Process ← Stats Update (IPC)
       ↓
Renderer ← Stats Update (IPC)
       ↓
UI Updates: Relay count +1
```

### Minimizing to Tray

```
User clicks window close button (X)
       ↓
Main Process: window.on('close')
       ↓
Check: app.isQuitting?
       ↓
NO → Prevent default
       ↓
Hide window (don't quit)
       ↓
Show notification: "Running in tray"
       ↓
Node Server: Continues running
       ↓
WebRTC connections: Still active
       ↓
Relays: Continue processing
```

---

## Security Architecture

### Sandboxing
```
┌─────────────────────────────────┐
│  Renderer Process (Untrusted)  │
│  • No node integration          │
│  • No direct filesystem access  │
│  • contextIsolation enabled     │
└────────────┬────────────────────┘
             │ preload.js (Bridge)
             │ contextBridge
             │ • Whitelist APIs only
             │ • Validate all inputs
┌────────────▼────────────────────┐
│   Main Process (Trusted)        │
│  • Full system access           │
│  • IPC validation               │
│  • Settings encryption          │
└─────────────────────────────────┘
```

### Data Protection
- **Settings**: Encrypted by electron-store
- **Wallet address**: Never exposed to web
- **Private keys**: NEVER stored
- **WebSocket**: Always uses WSS (TLS)
- **Node operations**: Sandboxed child process

---

## Performance Characteristics

### Memory Usage
```
Main Process:     ~80 MB
Renderer Process: ~100 MB
Node Server:      ~50 MB
Total:            ~230 MB
```

### CPU Usage
```
Idle:    1-2%
Active:  5-15%
Peak:    20-30% (during heavy relay load)
```

### Network
```
Signaling:  ~10 KB/s (keep-alive)
Relays:     ~100-500 KB/s (variable)
Peak:       ~5 MB/s (max throughput)
```

### Startup Time
```
Cold start:  3-5 seconds
Warm start:  2-3 seconds
```

---

## Build & Distribution

### Build Process

```
Source Code
    ↓
npm run build
    ↓
electron-builder
    ↓
┌─────────────┬──────────────┬─────────────┐
│   Windows   │    macOS     │    Linux    │
│  (.exe)     │   (.dmg)     │ (.AppImage) │
│  (NSIS)     │   (.zip)     │   (.deb)    │
│  (portable) │              │   (.rpm)    │
└─────────────┴──────────────┴─────────────┘
    ↓
dist/ folder
    ↓
GitHub Releases
    ↓
Users Download
```

### Distribution Channels

1. **GitHub Releases** (Primary)
   - Automatic updates via electron-updater
   - Version tracking
   - Release notes

2. **Website** (Secondary)
   - Direct download links
   - Platform auto-detection
   - Getting started guide

3. **App Stores** (Future)
   - Microsoft Store
   - Snapcraft
   - Homebrew Cask

---

## Technology Decisions

### Why Electron?
- ✅ Cross-platform (one codebase)
- ✅ Web technologies (React, TailwindCSS)
- ✅ Large ecosystem
- ✅ Auto-updates built-in
- ✅ System tray support
- ❌ Large file size (trade-off)

### Why React?
- ✅ Component reusability
- ✅ State management
- ✅ Real-time updates
- ✅ Large community
- ✅ Developer familiarity

### Why SimplePeer?
- ✅ Easy WebRTC abstraction
- ✅ Works with wrtc (Node.js)
- ✅ Cross-platform
- ✅ Battle-tested

### Why electron-store?
- ✅ Encrypted storage
- ✅ Simple API
- ✅ Automatic persistence
- ✅ Type-safe

---

## Future Enhancements

### Phase 1 (MVP) ✅
- [x] Basic node operations
- [x] System tray
- [x] Settings management
- [x] Real-time stats

### Phase 2 (Next)
- [ ] Auto-updates (electron-updater)
- [ ] Performance charts
- [ ] Multi-wallet support
- [ ] Bandwidth limiting

### Phase 3 (Advanced)
- [ ] Custom themes
- [ ] Plugin system
- [ ] Advanced routing
- [ ] Mobile companion app

---

## Monitoring & Analytics

### Crash Reporting
```javascript
// Recommended: Sentry
Sentry.init({
  dsn: 'YOUR_SENTRY_DSN',
  environment: 'production'
});
```

### Usage Analytics
```javascript
// Optional: Mixpanel/Amplitude
mixpanel.track('Node Started', {
  platform: process.platform,
  version: app.getVersion()
});
```

### Performance Monitoring
```javascript
// Built-in stats
const metrics = {
  uptime: process.uptime(),
  memory: process.memoryUsage(),
  cpu: process.cpuUsage()
};
```

---

## Troubleshooting

### Common Issues

**Issue**: Node won't start
```
Check: Wallet address valid?
Check: Internet connection?
Check: Firewall blocking?
Solution: Restart app
```

**Issue**: High memory usage
```
Check: Number of peer connections
Check: Memory leaks in stats tracking
Solution: Restart node server process
```

**Issue**: Can't find tray icon
```
Windows: Check hidden icons
macOS: Check menu bar
Linux: Install system tray extension
```

---

## Development Setup

### Prerequisites
```bash
node --version    # v18+
npm --version     # v9+
```

### Local Development
```bash
npm install       # Install dependencies
npm run dev       # Run in development
npm run build     # Build executable
```

### Debugging
```bash
# Enable DevTools
export ELECTRON_ENABLE_LOGGING=1
npm run dev

# View logs
tail -f ~/.config/ghost-whistle-desktop/logs/main.log
```

---

**This architecture provides a solid foundation for a professional desktop node application!**

