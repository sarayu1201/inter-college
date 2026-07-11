const http = require("https");

const options = {
  hostname: "hi-hello-production.up.railway.app",
  path: "/api/auth/admin-login",
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  res.setEncoding("utf8");
  res.on("data", (chunk) => {
    console.log(`BODY: ${chunk}`);
  });
});

req.on("error", (e) => {
  console.error(`problem with request: ${e.message}`);
});

// Write data to request body
req.write(JSON.stringify({ email: "admin@kr-academy.in", password: "admin" }));
req.end();
