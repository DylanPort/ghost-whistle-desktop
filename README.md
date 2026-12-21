# Ghost Whistle Desktop

Professional privacy node software for the Ghost Whistle network.

Electron desktop app that runs a Ghost Whistle node 24/7 from the system tray and links it to the operator's Solana wallet for rewards.

## Download

Installers for Windows, macOS and Linux are not published yet. For now, [build from source](#build-from-source).

## Features

- **24/7 Operation** - Runs continuously in background
- **System Tray** - Minimizes to tray, keeps running
- **Auto-start** - Launch on boot (optional)
- **Real-time Stats** - Live monitoring dashboard
- **Secure** - No private keys stored
- **Premium UI** - Dark terminal-style interface

## Quick Start

1. Build and launch the app (see below)
2. Go to Settings
3. Enter your Solana wallet address
4. Click "Save Settings"
5. Go to Dashboard
6. Click "[INITIALIZE NODE]"
7. Start earning!

## System Requirements

- **Windows**: Windows 10/11 (64-bit)
- **macOS**: macOS 10.15 (Catalina) or later
- **Linux**: Ubuntu 18.04+, Fedora 32+, or equivalent
- **RAM**: 4GB minimum (8GB recommended)
- **Disk**: 500MB free space
- **Network**: Stable internet connection

## Build from Source

```bash
# Clone repository
git clone https://github.com/DylanPort/ghost-whistle-desktop.git
cd ghost-whistle-desktop

# Install dependencies
npm install

# Run in development
npm run dev

# Build for your platform
npm run build

# Build for specific platform
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

## Technology

- **Electron** - Cross-platform desktop framework
- **WebSocket** - Real-time communication
- **Node.js** - Local node server (`node-server.js`)
- **HTML/CSS** - Terminal-style UI

## Support

- **Website**: [ghostwhistle.com](https://ghostwhistle.com)
- **Discord**: Join our community
- **Issues**: [GitHub Issues](https://github.com/DylanPort/ghost-whistle-desktop/issues)

## License

MIT License - See LICENSE file for details

---

Made with ⚡ by the Ghost Whistle team · [@DylanPort](https://github.com/DylanPort) · [@typostruct on X](https://x.com/typostruct)
