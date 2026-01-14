# DM Tracker Frontend

React dashboard for viewing DM logs, metrics, and AI-powered message analysis.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

3. Build for production:
```bash
npm run build
```

## Features

### Metrics Cards
- Total DMs sent
- Response rate percentage
- Average time to response
- Status breakdown (attempted, responded, blocked)

### DM Log Table
- Sortable and filterable table of all logged DMs
- Click rows for full details modal
- Update status directly from table
- Filter by platform, date range, organizer

### Message Analysis Panel
- AI-powered insights on what works
- Top keywords by response rate
- Successful phrases and patterns
- Response rate by time of day
- Appears after 20+ logged DMs

## Tech Stack

- React 18
- Vite (build tool)
- Tailwind CSS (styling)
- Chart.js (metrics visualization)
- date-fns (date formatting)

## API Integration

The frontend connects to the backend API at `http://localhost:3000/api` via Vite proxy configuration.

See `src/services/api.js` for all API methods.
