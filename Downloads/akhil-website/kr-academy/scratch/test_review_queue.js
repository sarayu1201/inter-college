const http = require("http");

const data = JSON.stringify({
  email: "admin@kr-academy.in",
  password: "admin"
});

const loginOptions = {
  hostname: "localhost",
  port: 5000,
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
    
    if (res.statusCode === 200) {
      const loginData = JSON.parse(body);
      const token = loginData.token;
      
      const getOptions = {
        hostname: "localhost",
        port: 5000,
        path: "/api/review?page=1&limit=10&status=Flagged (Needs Review)",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      };
      
      const getReq = http.request(getOptions, (getRes) => {
        let getBody = "";
        getRes.on("data", chunk => getBody += chunk);
        getRes.on("end", () => {
          console.log("GET REVIEW STATUS:", getRes.statusCode);
          console.log("GET REVIEW RESPONSE:", getBody);
        });
      });
      getReq.end();
    }
  });
});

req.on("error", (err) => {
  console.error("Local request failed:", err.message);
});

req.write(data);
req.end();
