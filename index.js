const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// Store the latest image and timestamp
let latestImage = null;
let lastUpdateTime = null;

// Middleware
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// Route to handle image uploads from ESP32
app.post('/upload', (req, res) => {
  const imageData = req.body.image;
  if (imageData) {
    latestImage = imageData;
    lastUpdateTime = new Date();
    console.log('Image received at', lastUpdateTime.toISOString());
    res.send('Image received');
  } else {
    res.status(400).send('No image data');
  }
});

// Route to serve the latest image
app.get('/latest-image', (req, res) => {
  if (latestImage) {
    res.type('image/jpeg');
    res.send(Buffer.from(latestImage, 'base64'));
  } else {
    res.status(404).send('No image available');
  }
});

// Route to check server status
app.get('/status', (req, res) => {
  res.json({
    status: 'online',
    lastUpdate: lastUpdateTime ? lastUpdateTime.toISOString() : 'never'
  });
});

// Route to serve the HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});