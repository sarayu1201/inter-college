const http = require("https");

const url = "https://hi-hello-w78a.onrender.com/assets/index-BCl3xQIW.js";
http.get(url, (res) => {
  let body = "";
  res.on("data", chunk => body += chunk);
  res.on("end", () => {
    console.log("Downloaded index.js, length:", body.length);
    
    // Search for patterns like ".railway.app" or "/api/"
    const regex = /https?:\/\/[a-zA-Z0-9-]+\.up\.railway\.app/g;
    const matches = body.match(regex);
    console.log("Found Railway URLs:", matches);
    
    // Let's also look for any string containing "admin-login" or similar to see the URL construction
    const idx = body.indexOf("admin-login");
    if (idx !== -1) {
      console.log("Context around 'admin-login':", body.substring(idx - 150, idx + 150));
    }
  });
}).on("error", (e) => {
  console.error("Failed to download index.js:", e.message);
});
