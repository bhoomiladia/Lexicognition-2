#!/bin/bash
# Setup script for Viva Voce Interview Bot (Linux/Mac)

echo "========================================"
echo "Viva Voce Interview Bot - Setup"
echo "========================================"
echo ""

# Check Python version
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.11 or higher"
    exit 1
fi

echo "[1/5] Checking Python version..."
python3 -c "import sys; exit(0 if sys.version_info >= (3, 11) else 1)"
if [ $? -ne 0 ]; then
    echo "ERROR: Python 3.11+ required"
    exit 1
fi
echo "✓ Python version OK"

echo ""
echo "[2/5] Installing dependencies..."
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi
echo "✓ Dependencies installed"

echo ""
echo "[3/5] Creating directories..."
mkdir -p uploads sessions static
echo "✓ Directories created"

echo ""
echo "[4/5] Checking environment variables..."
if [ ! -f ".env" ]; then
    echo "WARNING: .env file not found"
    echo "Creating from .env.example..."
    cp .env.example .env
    echo ""
    echo "IMPORTANT: Please edit .env and add your GEMINI_API_KEY"
    echo "Get your API key from: https://ai.google.dev/"
    echo ""
fi
echo "✓ Environment setup complete"

echo ""
echo "[5/5] Verifying installation..."
python3 -c "import fastapi, paperqa; print('✓ All imports successful')"
if [ $? -ne 0 ]; then
    echo "ERROR: Import verification failed"
    exit 1
fi

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your GEMINI_API_KEY"
echo "2. Run: python3 app.py"
echo "3. Open: http://localhost:8000"
echo ""
echo "For help, see README.md"
echo ""
