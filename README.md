# How to Run Nyoka-Djehut

## Quick Start
Double-click `start_project.bat` to launch all services.

## Manual Start

### 1. Backend
```bash
cd backend
npm start
```
Runs on: http://localhost:5000

### 2. AI Service
```bash
cd ai-service
python app.py
```
Runs on: http://localhost:5001

### 3. Frontend
```bash
cd react-app
npm run dev
```
Runs on: http://localhost:5173 (usually)

## Prerequisites
- Node.js
- Python
- MongoDB (must be running locally)
