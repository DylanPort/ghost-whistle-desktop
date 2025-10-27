# 🔨 Build Instructions for Ghost Whistle Desktop

## Prerequisites

Before building, ensure you have:

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))

### Platform-specific Requirements

#### Windows
- Windows 10/11
- No additional requirements

#### macOS
- macOS 10.15+
- Xcode Command Line Tools: `xcode-select --install`

#### Linux
- Ubuntu/Debian: `sudo apt-get install libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2`
- Fedora: `sudo dnf install nss atk at-spi2-atk cups-libs libdrm libxkbcommon libxcomposite libxdamage libxfixes libxrandr mesa-libgbm alsa-lib`

## Step 1: Clone and Install

```bash
# Navigate to the project directory
cd ghost-whistle-desktop

# Install dependencies
npm install
```

This will install:
- Electron
- electron-builder
- All node dependencies

## Step 2: Test in Development Mode

```bash
# Run the app in development mode
npm run dev
```

This launches the app without building executables. Use this to test changes.

## Step 3: Build Executables

### Build for Current Platform

```bash
npm run build
```

This creates an executable for your current OS in the `dist/` folder.

### Build for Windows (from any OS)

```bash
npm run build:win
```

**Output:**
- `dist/Ghost Whistle Desktop Setup 1.0.0.exe` - NSIS installer
- `dist/Ghost Whistle Desktop 1.0.0.exe` - Portable executable

**File sizes:** ~150-200 MB

### Build for macOS (requires macOS)

```bash
npm run build:mac
```

**Output:**
- `dist/Ghost Whistle Desktop-1.0.0.dmg` - DMG installer
- `dist/Ghost Whistle Desktop-1.0.0-mac.zip` - ZIP archive

**File sizes:** ~180-250 MB

⚠️ **Code Signing:** For distribution, you'll need an Apple Developer account and code signing certificate.

### Build for Linux

```bash
npm run build:linux
```

**Output:**
- `dist/Ghost Whistle Desktop-1.0.0.AppImage` - Universal Linux app
- `dist/ghost-whistle-desktop_1.0.0_amd64.deb` - Debian/Ubuntu package
- `dist/ghost-whistle-desktop-1.0.0.x86_64.rpm` - Fedora/RHEL package

**File sizes:** ~120-180 MB

### Build for All Platforms (from macOS or Linux)

```bash
npm run build:all
```

**Requirements:**
- Must be on macOS to build .dmg
- Must have wine installed for Windows builds on macOS/Linux

## Step 4: Add Icons (Optional but Recommended)

Create icons for better branding:

### Windows Icon (.ico)
- Size: 256x256 pixels
- Place at: `assets/icon.ico`

### macOS Icon (.icns)
- Sizes: 16x16, 32x32, 64x64, 128x128, 256x256, 512x512, 1024x1024
- Tool: [Image2icon](https://img2icnsapp.com/) or `iconutil`
- Place at: `assets/icon.icns`

### Linux Icon (.png)
- Size: 512x512 pixels
- Place at: `assets/icon.png`

### Tray Icon
- Size: 22x22 pixels (Windows/Linux) or 16x16 (macOS)
- Place at: `assets/tray-icon.png`

**Quick tip:** Use the Ghost Whistle logo (👻) from the main project.

## Step 5: Test the Build

After building:

### Windows
```bash
start dist/"Ghost Whistle Desktop Setup 1.0.0.exe"
```

### macOS
```bash
open dist/"Ghost Whistle Desktop-1.0.0.dmg"
```

### Linux (AppImage)
```bash
chmod +x dist/"Ghost Whistle Desktop-1.0.0.AppImage"
./dist/"Ghost Whistle Desktop-1.0.0.AppImage"
```

## Step 6: Code Signing (For Production)

### Windows Code Signing

1. Get a code signing certificate from a CA (DigiCert, Sectigo, etc.)
2. Install the certificate
3. Update `package.json`:

```json
"win": {
  "certificateFile": "path/to/cert.pfx",
  "certificatePassword": "your-password"
}
```

### macOS Code Signing

1. Join the Apple Developer Program ($99/year)
2. Generate certificates in Xcode
3. Update `package.json`:

```json
"mac": {
  "identity": "Developer ID Application: Your Name (TEAM_ID)"
}
```

### Linux Code Signing

Linux doesn't require code signing, but you can sign .deb packages with `dpkg-sig`.

## Troubleshooting

### "Cannot find module" errors

```bash
rm -rf node_modules
npm install
```

### Build fails on Windows

- Ensure you have .NET Framework 4.5+
- Run PowerShell as Administrator
- Install windows-build-tools: `npm install --global windows-build-tools`

### Build fails on macOS

- Update Xcode: `sudo softwareupdate -i -a`
- Accept Xcode license: `sudo xcodebuild -license accept`

### Build fails on Linux

```bash
# Ubuntu/Debian
sudo apt-get install build-essential

# Fedora
sudo dnf groupinstall "Development Tools"
```

### Large file sizes

This is normal for Electron apps. They bundle Node.js and Chromium.

To reduce size:
- Remove unused dependencies
- Use `asar` archiving (enabled by default)
- Enable compression in electron-builder config

## Distribution

### GitHub Releases

```bash
# Create a release on GitHub
# Upload the built executables as release assets

# Use GitHub Actions for automated builds (see .github/workflows/)
```

### Update Server

For auto-updates, configure electron-updater:

```json
"publish": {
  "provider": "github",
  "owner": "ghostwhistle",
  "repo": "desktop"
}
```

### Checksums

Generate SHA256 checksums for security:

```bash
# Windows (PowerShell)
Get-FileHash dist/*.exe -Algorithm SHA256 > checksums.txt

# macOS/Linux
shasum -a 256 dist/* > checksums.txt
```

## CI/CD with GitHub Actions

Create `.github/workflows/build.yml`:

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [windows-latest, macos-latest, ubuntu-latest]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - run: npm install
      - run: npm run build
      
      - uses: actions/upload-artifact@v3
        with:
          name: build-${{ matrix.os }}
          path: dist/*
```

## Next Steps

After building successfully:

1. ✅ Test the executable on a clean machine
2. ✅ Get it code signed (for production)
3. ✅ Create GitHub release
4. ✅ Upload to website/distribution platform
5. ✅ Set up auto-update server
6. ✅ Monitor crash reports (use Sentry or similar)

## Support

If you encounter build issues:
- Check [Electron Builder docs](https://www.electron.build/)
- Ask in our [Discord](https://discord.gg/ghostwhistle)
- Open an issue on GitHub

---

**Happy Building! 🚀**

