const axios = require("axios");

async function testApi() {
  try {
    console.log("Querying http://localhost:5000/api/superadmin/users...");
    const resSuper = await axios.get("http://localhost:5000/api/superadmin/users", {
      headers: {
        "x-user-email": "superadmin@kr-academy.in"
      }
    });
    console.log("Superadmin Response Status:", resSuper.status);
    console.log("Superadmin Students List:", resSuper.data.students);
    console.log("Superadmin Admins List:", resSuper.data.admins);

    console.log("\nQuerying http://localhost:5000/api/admin/users...");
    const resAdmin = await axios.get("http://localhost:5000/api/admin/users", {
      headers: {
        "x-user-email": "admin@kr-academy.in"
      }
    });
    console.log("Admin Response Status:", resAdmin.status);
    console.log("Admin Students List:", resAdmin.data);
  } catch (err) {
    if (err.response) {
      console.error("API error response status:", err.response.status);
      console.error("API error response data:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }
  }
}

testApi();
