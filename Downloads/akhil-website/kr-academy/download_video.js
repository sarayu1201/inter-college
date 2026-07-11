const fs = require('fs');
const https = require('https');
const path = require('path');

const dir = path.join(__dirname, 'src', 'assets');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

const destPath = path.join(dir, 'study-loop.mp4');
const file = fs.createWriteStream(destPath);

function download(url) {
  https.get(url, function(response) {
     if (response.statusCode === 302 || response.statusCode === 301) {
         // Follow redirect
         download(response.headers.location);
     } else if (response.statusCode === 200) {
         response.pipe(file);
         file.on('finish', function() {
             file.close();
             console.log('Download completed successfully to ' + destPath);
         });
     } else {
         console.error('Failed to download video, status code: ' + response.statusCode);
     }
  }).on('error', function(err) {
      console.error('Error downloading video: ' + err.message);
  });
}

download("https://github.com/intel-iot-devkit/sample-videos/raw/master/classroom.mp4");
