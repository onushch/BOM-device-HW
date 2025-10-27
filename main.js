const cameraVideo = document.getElementById('camera');
const cameraStatus = document.getElementById('camera-status');

navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    cameraVideo.srcObject = stream;
    cameraStatus.textContent = "Камера працює!";
  })
  .catch(err => cameraStatus.textContent = "Помилка доступу до камери");


const micContainer = document.getElementById('microphone-test');
const recordBtn = document.createElement('button');
recordBtn.classList.add('record-btn');
recordBtn.textContent = "🎤";
micContainer.appendChild(recordBtn);

const recordingsContainer = document.createElement('div');
recordingsContainer.classList.add('recordings');
micContainer.appendChild(recordingsContainer);

let mediaRecorder;
let audioChunks = [];
let audioCtx, analyser, dataArray, source;

navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    audioCtx = new AudioContext();
    source = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    source.connect(analyser);


    function animatePulse() {
      if (recordBtn.classList.contains('recording')) {
        analyser.getByteFrequencyData(dataArray);
        const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        const scale = 1 + volume / 120;
        recordBtn.style.transform = `scale(${scale})`;
      }
      requestAnimationFrame(animatePulse);
    }
    animatePulse();


    recordBtn.onclick = () => {
      if (!mediaRecorder || mediaRecorder.state === "inactive") {
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];
        mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const audioURL = URL.createObjectURL(audioBlob);
          addAudioElement(audioURL);
        };
        mediaRecorder.start();
        recordBtn.classList.add('recording');
      } else if (mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        recordBtn.classList.remove('recording');
        recordBtn.style.transform = 'scale(1)';
      }
    };
  })
  .catch(err => console.error("Мікрофон недоступний", err));


function addAudioElement(src) {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.alignItems = 'center';
  wrapper.style.gap = '10px';

  const audioEl = document.createElement('audio');
  audioEl.controls = true;
  audioEl.src = src;

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = "🗑️";
  deleteBtn.style.cursor = 'pointer';
  deleteBtn.onclick = () => wrapper.remove();

  wrapper.appendChild(audioEl);
  wrapper.appendChild(deleteBtn);
  recordingsContainer.appendChild(wrapper);
}


const keysPressed = document.getElementById('keys-pressed');
document.addEventListener('keydown', e => {
  keysPressed.textContent = e.key;
});


const mouseButtons = document.getElementById('mouse-buttons');
const mouseWheel = document.getElementById('mouse-wheel');
const mousePos = document.getElementById('mouse-pos');

document.addEventListener('mousedown', e => {
  mouseButtons.textContent = e.button === 0 ? "Ліва" : e.button === 2 ? "Права" : e.button;
});
document.addEventListener('mouseup', () => mouseButtons.textContent = "Нічого");
document.addEventListener('mousemove', e => mousePos.textContent = `${e.clientX}, ${e.clientY}`);
document.addEventListener('wheel', e => mouseWheel.textContent = e.deltaY);


const internetStatus = document.getElementById('internet-status');
internetStatus.textContent = navigator.onLine ? "Підключено" : "Відсутнє підключення";


const geoStatus = document.getElementById('geo-status');
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => geoStatus.textContent = `Широта: ${pos.coords.latitude}, Довгота: ${pos.coords.longitude}`,
    () => geoStatus.textContent = "Не вдалося визначити місцезнаходження"
  );
} else {
  geoStatus.textContent = "Геолокація не підтримується";
}
