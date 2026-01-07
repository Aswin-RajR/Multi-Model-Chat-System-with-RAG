# BYTZ Frontend

A modern, responsive web application for interacting with AI models, built with React, TypeScript, and Vite.

## Features

- **Multi-Model Support**: Switch between various models provided by Bytez.
- **Medical Assistant**: Dedicated chat interface for medical queries with RAG support.
- **Modern UI**: Clean design with support for reasoning/thinking blocks and syntax highlighting.
- **Secure Key Management**: Enter your API key in the UI; it's stored safely in your browser's local storage and never hardcoded.

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Vanilla CSS
- **Markdown Rendering**: `react-markdown` with GFM support.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Configuration

When the app opens, click the **Settings (Gear Icon)** in the top right corner to enter your **Bytez API Key**. This key is required for the General Chat functionality.

## Connection

The frontend expects the backend to be running at `http://localhost:8000`. Ensure the backend server is active before sending messages.
