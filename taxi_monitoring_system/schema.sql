-- Schema for Taxi Driver Monitoring System Database

CREATE TABLE IF NOT EXISTS drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    route TEXT NOT NULL,
    fatigue_score INTEGER DEFAULT 0,
    latitude REAL DEFAULT 13.0827,  -- Default Chennai coordinates
    longitude REAL DEFAULT 80.2707
);

-- Insert predefined driver data
INSERT OR IGNORE INTO drivers (username, password, route, fatigue_score, latitude, longitude) VALUES
('kathir', '12345', 'Route A', 0, 13.0827, 80.2707),
('kavin', '67890', 'Route B', 0, 13.0827, 80.2707),
('karthik', '13579', 'Route C', 0, 13.0827, 80.2707);
