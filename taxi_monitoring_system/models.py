import sqlite3

class Driver:
    def __init__(self, id, username, password, route, fatigue_score, latitude=13.0827, longitude=80.2707):
        self.id = id
        self.username = username
        self.password = password
        self.route = route
        self.fatigue_score = fatigue_score
        self.latitude = latitude
        self.longitude = longitude

    @staticmethod
    def get_by_username(username):
        conn = sqlite3.connect('drivers.db')
        c = conn.cursor()
        c.execute('SELECT * FROM drivers WHERE username = ?', (username,))
        row = c.fetchone()
        conn.close()
        if row:
            return Driver(*row)
        return None

    def update_fatigue(self, score):
        self.fatigue_score = score
        conn = sqlite3.connect('drivers.db')
        c = conn.cursor()
        c.execute('UPDATE drivers SET fatigue_score = ? WHERE id = ?', (score, self.id))
        conn.commit()
        conn.close()
