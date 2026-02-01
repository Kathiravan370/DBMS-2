from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from flask_socketio import SocketIO, emit
import cv2
import base64
import numpy as np
from models import Driver
from ml_module import detect_fatigue
import os

app = Flask(__name__)
app.secret_key = 'your_secret_key'
socketio = SocketIO(app)

# Initialize DB
if not os.path.exists('drivers.db'):
    from init_db import init_db
    init_db()

@app.route('/')
def index():
    if 'username' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        driver = Driver.get_by_username(username)
        if driver and driver.password == password:
            session['username'] = username
            session['driver_id'] = driver.id
            return redirect(url_for('dashboard'))
        else:
            return render_template('login.html', error='Invalid credentials')
    return render_template('login.html')

@app.route('/dashboard')
def dashboard():
    if 'username' not in session:
        return redirect(url_for('login'))
    driver = Driver.get_by_username(session['username'])
    return render_template('dashboard.html', driver=driver)

@app.route('/logout')
def logout():
    if 'username' in session:
        driver = Driver.get_by_username(session['username'])
        # Update fatigue score on logout (placeholder: set to 0 or keep current)
        driver.update_fatigue(driver.fatigue_score)
    session.clear()
    return redirect(url_for('login'))

@socketio.on('frame')
def handle_frame(data):
    # Decode base64 image
    img_data = base64.b64decode(data['image'].split(',')[1])
    np_arr = np.frombuffer(img_data, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    fatigue_score, alert = detect_fatigue(frame)

    # Update DB
    driver = Driver.get_by_username(session.get('username'))
    if driver:
        driver.update_fatigue(fatigue_score)

    # Check hotspot (simple simulation: trigger if fatigue > 70 or random chance)
    hotspot_alert = False
    if driver and (fatigue_score > 70 or np.random.random() < 0.05):  # 5% chance or high fatigue
        hotspot_alert = True

    emit('update', {
        'fatigue_score': fatigue_score,
        'alert': alert,
        'hotspot': hotspot_alert
    })

@socketio.on('restart_alert')
def handle_restart_alert():
    # Logic to restart the alert system
    # For example, reset fatigue score or acknowledge the alert
    driver = Driver.get_by_username(session.get('username'))
    if driver:
        # Reset fatigue score to a lower value or acknowledge
        driver.update_fatigue(max(0, driver.fatigue_score - 20))  # Reduce by 20 as example
        emit('update', {
            'fatigue_score': driver.fatigue_score,
            'alert': False,  # Clear alert
            'hotspot': False
        })

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', debug=True)
