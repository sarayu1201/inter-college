const http = require("https");

const data = JSON.stringify({
  email: "admin@kr-academy.in",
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
    
    if (res.statusCode === 200) {
      const loginData = JSON.parse(body);
      const token = loginData.token;
      console.log("Admin token:", token);
      
      const endpoints = [
        "/api/admin/users",
        "/api/admin/scrapers",
        "/api/review?page=1&limit=10&status=Flagged%20(Needs%20Review)"
      ];
      
      endpoints.forEach(path => {
        const getOptions = {
          hostname: "hi-hello-production.up.railway.app",
          port: 443,
          path: path,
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
            console.log(`PATH: ${path} | STATUS: ${getRes.statusCode}`);
            console.log(`RESPONSE snippet: ${getBody.substring(0, 100)}`);
          });
        });
        getReq.end();
      });
    }
  });
});

req.write(data);
req.end();
