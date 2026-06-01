#!/bin/bash

echo "Starting setup for Shastrarth..."

# Setup backend venv
echo "Setting up Python environment..."
cd backend
python -m venv .venv
source .venv/bin/activate || source .venv/Scripts/activate
pip install -r requirements.txt
cd ..

# Setup frontend Node modules
echo "Installing Node dependencies..."
cd frontend
npm install
cd ..

echo "Setup complete! Run 'npm run dev --prefix frontend' and 'uvicorn app.main:app --app-dir backend --reload' to start."
