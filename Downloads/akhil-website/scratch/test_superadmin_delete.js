const http = require("https");

const data = JSON.stringify({
  email: "superadmin@kr-academy.in",
  password: "superadmin"
});

const loginOptions = {
  hostname: "hi-hello-production.up.railway.app",
  port: 443,
  path: "/api/auth/superadmin-login",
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
      
      // Let's perform GET /api/superadmin/users
      const getOptions = {
        hostname: "hi-hello-production.up.railway.app",
        port: 443,
        path: "/api/superadmin/users",
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "x-user-email": "superadmin@kr-academy.in"
        }
      };
      
      const getReq = http.request(getOptions, (getRes) => {
        let getBody = "";
        getRes.on("data", chunk => getBody += chunk);
        getRes.on("end", () => {
          console.log("GET USERS STATUS:", getRes.statusCode);
          const users = JSON.parse(getBody);
          console.log("Admins count:", users.admins ? users.admins.length : 0);
          console.log("Students count:", users.students ? users.students.length : 0);
          
          if (users.admins && users.admins.length > 0) {
            // Find an admin to delete (excluding primary seed accounts)
            const target = users.admins.find(a => a.email !== "admin@kr-academy.in" && a.email !== "superadmin@kr-academy.in");
            if (target) {
              console.log(`Found target to delete: ${target.email} (id: ${target._id})`);
              
              // Let's perform DELETE /api/superadmin/delete-user/${target._id}
              const deleteOptions = {
                hostname: "hi-hello-production.up.railway.app",
                port: 443,
                path: `/api/superadmin/delete-user/${target._id}`,
                method: "DELETE",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${token}`,
                  "x-user-email": "superadmin@kr-academy.in"
                }
              };
              
              const delReq = http.request(deleteOptions, (delRes) => {
                let delBody = "";
                delRes.on("data", chunk => delBody += chunk);
                delRes.on("end", () => {
                  console.log("DELETE STATUS:", delRes.statusCode);
                  console.log("DELETE RESPONSE:", delBody);
                });
              });
              delReq.end();
            } else {
              console.log("No deleteable target admin found.");
            }
          }
        });
      });
      getReq.end();
    }
  });
});

req.write(data);
req.end();
