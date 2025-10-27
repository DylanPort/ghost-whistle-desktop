# Assets Directory

This directory contains icons and assets for the Ghost Whistle Desktop application.

## Required Files

### Application Icons

1. **icon.png** (512x512 pixels)
   - Main application icon for Linux
   - Used in app launchers and task managers
   
2. **icon.ico** (256x256 pixels, Windows)
   - Main application icon for Windows
   - Multi-resolution icon file
   
3. **icon.icns** (macOS icon set)
   - Main application icon for macOS
   - Contains multiple sizes (16x16 to 1024x1024)

4. **tray-icon.png** (22x22 pixels)
   - System tray icon
   - Should be simple and monochrome for best visibility
   - Works on all platforms

## Creating Icons

### Quick Method (Recommended)

1. Use the Ghost Whistle logo (👻) as the base
2. Create a 512x512 PNG with transparent background
3. Use online converters:
   - **Windows .ico**: https://convertio.co/png-ico/
   - **macOS .icns**: https://cloudconvert.com/png-to-icns
   - **Tray icon**: Resize to 22x22 in any image editor

### Manual Method

#### Windows Icon (.ico)

```bash
# Using ImageMagick
convert icon.png -define icon:auto-resize=256,128,96,64,48,32,24,16 icon.ico
```

#### macOS Icon (.icns)

```bash
# Create iconset folder
mkdir icon.iconset

# Generate all sizes
sips -z 16 16     icon.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon.png --out icon.iconset/icon_512x512.png
sips -z 1024 1024 icon.png --out icon.iconset/icon_512x512@2x.png

# Convert to icns
iconutil -c icns icon.iconset
```

#### Tray Icon

```bash
# Using ImageMagick - create a small, simple version
convert icon.png -resize 22x22 tray-icon.png
```

## Placeholder Icons

If you don't have custom icons yet, the build will use default Electron icons.

To add them later:
1. Place the icon files in this directory
2. Rebuild the application
3. The new icons will be embedded automatically

## Design Guidelines

### Application Icon
- **Style**: Modern, clean, recognizable at small sizes
- **Colors**: Match Ghost Whistle brand (dark backgrounds, purple/cyan accents)
- **Shape**: Square with rounded corners
- **Background**: Solid color or subtle gradient

### Tray Icon
- **Style**: Simple, minimal, monochrome preferred
- **Size**: 22x22 pixels (will be scaled by OS)
- **Colors**: White or light gray (for dark mode), black (for light mode)
- **Design**: Simplified version of main icon or ghost symbol

## Testing Icons

After building, check how icons look:

- **Windows**: Task Manager, Start Menu, System Tray
- **macOS**: Dock, Applications folder, Menu Bar
- **Linux**: Application launcher, System Tray, Task Switcher

## Current Status

⚠️ **No icons included yet!**

The app will use default Electron icons until you add custom ones here.

## Quick Setup

Copy the Ghost Whistle logo from the main project:

```bash
# From the main project root
cp public/whistel_logo_top_right_2048.png ghost-whistle-desktop/assets/icon.png

# Resize for tray
# (Use an image editor or ImageMagick)
```

Then rebuild the app.

