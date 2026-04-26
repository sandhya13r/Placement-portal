#!/bin/bash
set -e
echo "==============================="
echo " Placement Portal Setup Script"
echo "==============================="

cd "$(dirname "$0")/backend"

echo "[1/4] Creating virtual environment..."
python3 -m venv venv
source venv/bin/activate

echo "[2/4] Installing Python dependencies..."
pip install --upgrade pip
pip install \
  Flask==3.0.3 \
  Flask-SQLAlchemy==3.1.1 \
  Flask-JWT-Extended==4.6.0 \
  Flask-Caching==2.3.0 \
  Flask-Mail==0.10.0 \
  Werkzeug==3.0.3 \
  celery==5.4.0 \
  redis==5.0.7 \
  SQLAlchemy==2.0.31 \
  requests==2.32.3

echo "[3/4] Checking Redis..."
if ! redis-cli ping > /dev/null 2>&1; then
  echo "  WARNING: Redis is not running. Start it with: redis-server"
  echo "  On Mac: brew install redis && brew services start redis"
  echo "  On Ubuntu: sudo apt install redis-server && sudo systemctl start redis"
else
  echo "  Redis is running ✓"
fi

echo "[4/4] Setup complete!"
echo ""
echo "==============================="
echo " HOW TO RUN"
echo "==============================="
echo ""
echo "Terminal 1 — Flask API:"
echo "  cd backend && source venv/bin/activate && python app.py"
echo ""
echo "Terminal 2 — Celery Worker:"
echo "  cd backend && source venv/bin/activate && celery -A app.celery worker --loglevel=info"
echo ""
echo "Terminal 3 — Celery Beat (scheduled jobs):"
echo "  cd backend && source venv/bin/activate && celery -A app.celery beat --loglevel=info"
echo ""
echo "Then open: http://localhost:5000"
echo ""
echo "Default admin login:"
echo "  Email:    admin@placement.com"
echo "  Password: Admin@1234"
echo ""
