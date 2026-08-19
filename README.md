# AI Health Screening Voice App

This project implements a web application where a user can have a live, push-to-talk voice conversation with an AI medical agent that conducts a basic health screening. 

## Features
- **Live Voice Conversation**: Push-to-talk interface using WebSockets.
- **Adaptive AI**: Uses Google's **Gemini 3.6 Flash** to guide the conversation adaptively.
- **Speech-to-Text (STT)**: Powered by the browser's native **Web Speech API** (completely free, zero latency).
- **Text-to-Speech (TTS)**: Powered by the browser's native **SpeechSynthesis API** (completely free).
- **Auto-Language Detection**: The AI dynamically responds in the language spoken by the user (Hindi/English).
- **Structured Report**: Generates a clean JSON-based summary of the intake call at the end.

## Architecture Pipeline
- Frontend (React + Vite) connects to Backend (Node.js + Express) via WebSockets.
- User holds the record button; the browser's Speech Recognition API transcribes their speech locally.
- The transcribed text is sent to the backend over WebSocket.
- The server appends the user's text to the conversation history and queries **Gemini 3.6 Flash**.
- Gemini's text response is sent back to the client over WebSocket.
- The frontend reads the response aloud using the browser's Text-to-Speech engine.
- When the call ends, the entire conversation history is passed back to Gemini with JSON-mode enabled to produce a structured medical health report.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+ recommended)
- A **Google Gemini API Key** (Completely free tier works perfectly). Get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
- **Google Chrome** browser (Required for the Web Speech Recognition API).

### 2. Backend Setup
1. Navigate to the `backend` folder.
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create an environment file: edit the `.env` file in the `backend` directory and add your API key:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Start the server:
   ```bash
   npm start
   ```

### 3. Frontend Setup
1. Open a new terminal window and navigate to the `frontend` folder.
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open **Google Chrome** to the URL provided by Vite (usually `http://localhost:5173` or `5174`).

## Usage
1. Click **Start Call Now**.
2. Wait for the initial AI greeting to be spoken.
3. Hold down the **Microphone** button to speak. Release it to send your voice.
4. Listen to the AI's response.
5. Click the red **End Call** button when finished.
6. View the structured health report.
