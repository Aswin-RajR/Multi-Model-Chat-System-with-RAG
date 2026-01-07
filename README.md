# BYTZ AI Project

![BYTZ Workflow](./gif/bytz.gif)

BYTZ is a full-stack AI platform consisting of a high-performance React frontend and a FastAPI backend. It features general-purpose chat capabilities via the Bytez SDK and specialized medical chat using RAG.

## Project Structure

- **/frontend**: React application (Vite + TypeScript)
- **/backend**: FastAPI server (Python)

## Setup Overview

For detailed setup instructions, please refer to the README in each subdirectory:

1. [Frontend Setup](./frontend/README.md)
2. [Backend Setup](./backend/README.md)

## Quick Start

1. Start the backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Key Security

This project is designed with security in mind:
- **No Hardcoded Keys**: API keys are never stored in the source code.
- **Client-Side Management**: Users enter their API keys in the frontend UI.
- **No Logging**: The backend has been updated to ensure keys are not printed to logs.
