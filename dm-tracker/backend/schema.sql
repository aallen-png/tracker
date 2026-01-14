-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    team_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- DM Logs table
CREATE TABLE IF NOT EXISTS dm_logs (
    id SERIAL PRIMARY KEY,
    recipient_handle VARCHAR(255) NOT NULL,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('instagram', 'twitter', 'tiktok')),
    message_text TEXT NOT NULL,
    sent_timestamp TIMESTAMP NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('attempted', 'responded', 'blocked')),
    response_timestamp TIMESTAMP,
    notes TEXT,
    organizer_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    conversation_thread_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_dm_logs_user_id ON dm_logs(organizer_user_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_platform ON dm_logs(platform);
CREATE INDEX IF NOT EXISTS idx_dm_logs_status ON dm_logs(status);
CREATE INDEX IF NOT EXISTS idx_dm_logs_sent_timestamp ON dm_logs(sent_timestamp);
CREATE INDEX IF NOT EXISTS idx_dm_logs_conversation_thread ON dm_logs(conversation_thread_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dm_logs_updated_at BEFORE UPDATE ON dm_logs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
