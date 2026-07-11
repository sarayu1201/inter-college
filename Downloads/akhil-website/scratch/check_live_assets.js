const http = require("https");

function checkAsset(filename) {
  const url = `https://hi-hello-w78a.onrender.com/assets/${filename}`;
  http.get(url, (res) => {
    let body = "";
    res.on("data", chunk => body += chunk);
    res.on("end", () => {
      console.log(`Checking ${filename}: status=${res.statusCode}, length=${body.length}`);
      const hasUrl = body.includes("hi-hello-production.up.railway.app");
      const hasLocalhost = body.includes("localhost:5000");
      console.log(`  Contains Railway URL: ${hasUrl}`);
      console.log(`  Contains Localhost URL: ${hasLocalhost}`);
      
      // Print context around the word "VITE_API_URL" or "admin-login"
      const loginIdx = body.indexOf("admin-login");
      if (loginIdx !== -1) {
        console.log(`  Context around 'admin-login': ...${body.substring(loginIdx - 100, loginIdx + 100)}...`);
      } else {
        console.log("  'admin-login' not found in this file.");
      }
    });
  });
}

checkAsset("index-BF1X7YDT.js");
checkAsset("index-BW1AaPXX.js");
checkAsset("AdminPortal-C0s-0dEM.js");
