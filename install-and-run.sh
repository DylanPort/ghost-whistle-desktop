#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "========================================"
echo "  Ghost Whistle Desktop - Setup"
echo "========================================"
echo -e "${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}ERROR: Node.js is not installed!${NC}"
    echo ""
    echo "Please install Node.js first:"
    echo "  Ubuntu/Debian: sudo apt install nodejs npm"
    echo "  Fedora: sudo dnf install nodejs npm"
    echo "  macOS: brew install node"
    echo ""
    echo "Or download from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
echo -e "${GREEN}Checking Node.js version...${NC}"
node --version
echo ""

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
echo "This may take a few minutes..."
echo ""

npm install

if [ $? -ne 0 ]; then
    echo ""
    echo -e "${RED}ERROR: Failed to install dependencies!${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}========================================"
echo "  Installation Complete!"
echo "========================================${NC}"
echo ""
echo "What would you like to do?"
echo ""
echo "[1] Run in development mode"
echo "[2] Build executable"
echo "[3] Exit"
echo ""
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo ""
        echo -e "${YELLOW}Starting Ghost Whistle Desktop in development mode...${NC}"
        echo ""
        npm run dev
        ;;
    2)
        echo ""
        echo -e "${YELLOW}Building executable...${NC}"
        echo "This may take several minutes..."
        echo ""
        
        # Detect OS
        if [[ "$OSTYPE" == "darwin"* ]]; then
            npm run build:mac
        else
            npm run build:linux
        fi
        
        if [ $? -eq 0 ]; then
            echo ""
            echo -e "${GREEN}========================================"
            echo "  Build Complete!"
            echo "========================================${NC}"
            echo ""
            echo "Your executable is located at:"
            echo "$(pwd)/dist/"
            echo ""
            
            # Open dist folder
            if [[ "$OSTYPE" == "darwin"* ]]; then
                open dist/
            else
                xdg-open dist/ 2>/dev/null || nautilus dist/ 2>/dev/null || echo "Please check the dist/ folder"
            fi
        else
            echo ""
            echo -e "${RED}ERROR: Build failed!${NC}"
            exit 1
        fi
        ;;
    3)
        echo ""
        echo "Exiting..."
        exit 0
        ;;
    *)
        echo ""
        echo -e "${RED}Invalid choice!${NC}"
        exit 1
        ;;
esac

