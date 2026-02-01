import cv2
import numpy as np

# Load Haar cascades
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_eye.xml')

def detect_fatigue(frame):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    fatigue_score = 0
    alert = False

    for (x, y, w, h) in faces:
        roi_gray = gray[y:y+h, x:x+w]
        roi_color = frame[y:y+h, x:x+w]
        eyes = eye_cascade.detectMultiScale(roi_gray)

        if len(eyes) < 2:
            fatigue_score += 60  # Eyes closed or not detected
            alert = True

        # Simple head pose estimation (placeholder: check if face is tilted)
        # For simplicity, assume if face is not centered, it's tilted
        center_x = x + w/2
        frame_center = frame.shape[1] / 2
        if abs(center_x - frame_center) > 50:
            fatigue_score += 40
            alert = True

    fatigue_score = min(fatigue_score, 100)
    return fatigue_score, alert
