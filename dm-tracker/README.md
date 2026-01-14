# DM Tracker

Social DM tracking tool for community organizers - Chrome Extension + Dashboard

## Project Structure

- `/backend` - Node.js + Express API with PostgreSQL database
- `/frontend` - React dashboard for metrics and DM log management
- `/extension` - Chrome Extension for Instagram DM tracking

## V1 Features (Manual Trigger)

- Chrome extension to manually log Instagram DMs
- Web dashboard with metrics and DM log table
- AI-powered message analysis
- Response rate tracking

## V2 Features (Auto-Watching)

- Automatic DM detection and logging
- Auto-update response status
- Multi-platform support (Instagram, Twitter, TikTok)

## Setup

See individual directories for setup instructions:
- [Backend Setup](./backend/README.md)
- [Frontend Setup](./frontend/README.md)
- [Extension Setup](./extension/README.md)

## Build Order

1. Backend API + Database
2. Dashboard UI
3. Chrome Extension V1 (manual trigger)
4. AI Message Analysis
5. V2: Auto-watching features
