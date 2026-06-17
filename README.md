# LearnLMS Streaming

A modern, fast, and scalable Learning Management System (LMS) built with Svelte 5 and ElysiaJS, featuring robust video streaming and chunked uploads.

## ✨ Features

- **HLS Video Streaming**: Automatically processes uploaded MP4 videos into HLS (HTTP Live Streaming) format using FFmpeg for adaptive bitrate streaming.
- **Chunked Uploads**: Seamlessly upload large video files (up to 3GB) with progress bars, bypassing traditional proxy/tunnel size limits.
- **Authentication**: Secure user authentication powered by Lucia Auth.
- **Premium UI**: Built with Svelte 5 runes (`$state`, `$derived`) and Vidstack Player for a responsive, modern video playback experience.

## 🛠️ Tech Stack

- **Frontend**: SvelteKit (Svelte 5), Vite, Vidstack (Video Player)
- **Backend**: Bun, ElysiaJS
- **Database**: PostgreSQL 16, Drizzle ORM
- **Auth**: Lucia Auth
- **Media Processing**: FFmpeg

## 📋 Requirements

Before running the application, ensure you have the following installed:
- **Bun** (v1.1+)
- **PostgreSQL 16** (Running locally or via Docker)
- **FFmpeg** (Must be installed and available in your system's PATH)

## 🚀 Setup & Installation

### 1. Database Configuration
Ensure **PostgreSQL 16** is running and you have created a database (e.g., `lms`).
Create a `.env` file in the `backend/` directory and configure your connection:
```env
DATABASE_URL="postgres://<username>:<password>@localhost:5432/lms"
PORT=3000
FRONTEND_URL="http://localhost:5173"
```

### 2. Backend Setup
Navigate to the backend directory, install dependencies, and start the server:
```bash
cd backend
bun install
bun run dev      # Start the Elysia development server
```

*(Note: Ensure your Drizzle schema is synced to the database before running).*

### 3. Frontend Setup
Create a `.env` file in the `frontend/` directory:
```env
PUBLIC_API_URL="http://localhost:3000/api"
PUBLIC_API_BASE="http://localhost:3000"
```

Navigate to the frontend directory, install dependencies, and start the frontend:
```bash
cd frontend
bun install      # or npm install
bun run dev      # Start the SvelteKit development server
```

## 🏗️ Application Architecture

- **`frontend/`**: Contains the SvelteKit application. Video players are implemented via `Vidstack` components. API requests are made dynamically using `$env/static/public` variables.
- **`backend/`**: Contains the ElysiaJS API. 
  - Routes handle module management and video uploads.
  - Video uploads are processed via chunking (`/api/videos/upload-chunk`) to safely support files up to 3GB without memory crashes.
  - FFmpeg asynchronously encodes MP4 files to HLS `.m3u8` playlists and `.ts` segments.
