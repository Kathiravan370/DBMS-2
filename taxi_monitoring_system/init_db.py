import sqlite3

def init_db():
    conn = sqlite3.connect('drivers.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS drivers (
                    id INTEGER PRIMARY KEY,
                    username TEXT UNIQUE,
                    password TEXT,
                    route TEXT,
                    fatigue_score INTEGER DEFAULT 0,
                    latitude REAL DEFAULT 13.0827,
                    longitude REAL DEFAULT 80.2707
                )''')
    # Insert predefined drivers
    drivers = [
        ('kathir', '12345', 'Route A', 0, 13.0827, 80.2707),
        ('kavin', '67890', 'Route B', 0, 13.0827, 80.2707),
        ('karthik', '13579', 'Route C', 0, 13.0827, 80.2707)
    ]
    c.executemany('INSERT OR IGNORE INTO drivers (username, password, route, fatigue_score, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)', drivers)
    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized.")
