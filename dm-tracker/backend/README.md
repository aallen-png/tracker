# DM Tracker Backend

Node.js + Express API with PostgreSQL database for tracking DM outreach.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL database:
```bash
createdb dm_tracker
```

3. Run the schema to create tables:
```bash
psql dm_tracker < schema.sql
```

4. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

5. Start the server:
```bash
npm run dev  # Development with auto-reload
npm start    # Production
```

## API Endpoints

### DM Logs
- `POST /api/dm-logs` - Create new DM log
- `PATCH /api/dm-logs/:id` - Update DM log status
- `GET /api/dm-logs` - List all DM logs (with filters)
- `GET /api/dm-logs/:id` - Get single DM log

### Metrics
- `GET /api/metrics` - Get dashboard metrics
  - Total DMs sent
  - Response rate
  - Average time to response
  - Status breakdown
  - Platform breakdown
  - Response rate by time of day

### AI Analysis
- `GET /api/message-analysis` - Get AI-powered message insights
  - Requires at least 20 logged DMs
  - Uses Anthropic API for pattern analysis
  - Returns keyword analysis and recommendations

## Query Parameters

### DM Logs
- `user_id` - Filter by organizer
- `platform` - Filter by platform (instagram, twitter, tiktok)
- `status` - Filter by status (attempted, responded, blocked)
- `date_from` - Filter by start date
- `date_to` - Filter by end date
- `limit` - Pagination limit (default: 100)
- `offset` - Pagination offset (default: 0)

### Metrics
- `user_id` - Filter metrics by organizer
- `date_from` - Filter by start date
- `date_to` - Filter by end date

## Database Schema

See `schema.sql` for full schema definition.

### Tables
- `users` - User accounts
- `dm_logs` - DM tracking records
