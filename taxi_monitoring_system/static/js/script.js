const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const socket = io();
let stream = null;

function startCamera() {
    // For external devices, we need to force permission request
    // Skip permission check and directly request access
    requestCameraAccess();
}

function requestCameraAccess() {
    navigator.mediaDevices.getUserMedia({
        video: {
            deviceId: undefined, // Let user choose
            width: { ideal: 640 },
            height: { ideal: 480 }
        }
    })
        .then(newStream => {
            stream = newStream;
            video.srcObject = stream;
            updateCameraStatus(true);
        })
        .catch(err => {
            console.error('Error accessing webcam:', err);
            let errorMsg = 'Camera access failed. ';
            if (err.name === 'NotAllowedError') {
                errorMsg += 'Please allow camera access when prompted.';
            } else if (err.name === 'NotFoundError') {
                errorMsg += 'No camera found. Check if your external camera is connected.';
            } else if (err.name === 'NotReadableError') {
                errorMsg += 'Camera is already in use by another application.';
            } else {
                errorMsg += err.message;
            }
            updateCameraStatus(false, errorMsg);
        });
}

function updateCameraStatus(isActive, errorMessage = '') {
    const cameraStatus = document.querySelector('.camera-status');
    const cameraFeed = document.querySelector('.camera-feed');
    const retryBtn = document.getElementById('retry-camera-btn');
    const startBtn = document.getElementById('start-camera-btn');

    if (isActive) {
        cameraStatus.innerHTML = '<i class="fas fa-circle"></i> Live';
        cameraStatus.style.background = '#dcfce7';
        cameraStatus.style.color = '#166534';
        if (retryBtn) retryBtn.style.display = 'none';
        if (startBtn) startBtn.style.display = 'none'; // Hide start button when camera is active
    } else {
        cameraStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
        cameraStatus.style.background = '#fee2e2';
        cameraStatus.style.color = '#991b1b';
        if (retryBtn) retryBtn.style.display = 'inline-block';
        if (startBtn) startBtn.style.display = 'inline-block'; // Show start button when camera is not active
        // Show error message
        const errorDiv = document.createElement('div');
        errorDiv.id = 'camera-error';
        errorDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: #991b1b; font-weight: 600;';
        errorDiv.innerHTML = `<i class="fas fa-video-slash" style="font-size: 2rem; display: block; margin-bottom: 10px;"></i>Camera access failed.<br><small>${errorMessage || 'Please check permissions and try again.'}</small>`;
        cameraFeed.appendChild(errorDiv);
    }
}

// Start camera automatically for external camera
startCamera();

setInterval(() => {
    if (stream && video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataURL = canvas.toDataURL('image/jpeg');
        socket.emit('frame', { image: dataURL });
    }
}, 1000); // Send frame every second

socket.on('update', (data) => {
    // Update fatigue score display
    const fatigueScoreElement = document.querySelector('#fatigue-score-display .fatigue-score');
    fatigueScoreElement.textContent = data.fatigue_score;
    fatigueScoreElement.className = 'fatigue-score ' + (data.fatigue_score > 50 ? 'fatigue-high' : 'fatigue-normal');

    // Update alerts summary
    const alertsSummary = document.getElementById('alerts-summary');
    if (data.alert) {
        alertsSummary.innerHTML = '<p><i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i> Fatigue Alert Active</p><p><i class="fas fa-clock"></i> Last check: Just now</p>';
    } else {
        alertsSummary.innerHTML = '<p><i class="fas fa-shield-alt" style="color: #28a745;"></i> No active alerts</p><p><i class="fas fa-clock"></i> Last check: Just now</p>';
    }

    // Show popup alerts
    const alertsContainer = document.getElementById('alerts-container');
    alertsContainer.innerHTML = '';

    if (data.alert) {
        const alertBox = document.createElement('div');
        alertBox.className = 'alert-box fatigue-alert';
        alertBox.innerHTML = '<i class="fas fa-exclamation-triangle"></i> 🚨 Alert! Don\'t Sleep!';
        alertsContainer.appendChild(alertBox);
        alertBox.style.display = 'block';

        // Show restart button
        const restartBtn = document.getElementById('restart-btn');
        restartBtn.style.display = 'block';

        // Voice alert
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance('Alert! Don\'t Sleep!');
            window.speechSynthesis.speak(utterance);
        } else {
            console.warn('Speech synthesis not supported in this browser');
        }
    } else {
        // Hide restart button if no alert
        const restartBtn = document.getElementById('restart-btn');
        restartBtn.style.display = 'none';
    }

    if (data.hotspot) {
        const hotspotBox = document.createElement('div');
        hotspotBox.className = 'alert-box hotspot-alert';
        hotspotBox.innerHTML = '<i class="fas fa-map-marker-alt"></i> ⚠️ You are entering a traffic hotspot area!';
        alertsContainer.appendChild(hotspotBox);
        hotspotBox.style.display = 'block';
    }
});

// Handle restart button click
document.getElementById('restart-btn').addEventListener('click', () => {
    socket.emit('restart_alert');
    document.getElementById('restart-btn').style.display = 'none';
    // Optionally, provide feedback
    alert('Alert acknowledged. System restarting...');
});

// Handle start camera button click
document.getElementById('start-camera-btn').addEventListener('click', () => {
    startCamera();
});

// Handle retry camera button click
document.getElementById('retry-camera-btn').addEventListener('click', () => {
    // Remove existing error message
    const errorDiv = document.getElementById('camera-error');
    if (errorDiv) errorDiv.remove();
    // Try to start camera again
    startCamera();
});
