const http = require("https");

const data = JSON.stringify({
  email: "admin@kr-institute-of-learning.in",
  password: "admin"
});

const loginOptions = {
  hostname: "hi-hello-production.up.railway.app",
  port: 443,
  path: "/api/auth/admin-login",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": data.length
  }
};

const req = http.request(loginOptions, (res) => {
  let body = "";
  res.on("data", chunk => body += chunk);
  res.on("end", () => {
    console.log("LOGIN STATUS:", res.statusCode);
    console.log("LOGIN RESPONSE:", body);
  });
});

req.write(data);
req.end();
