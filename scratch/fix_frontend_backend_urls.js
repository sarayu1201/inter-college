const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..", "frontend", "src");

const filesToFix = [
  "App.jsx",
  "pages/AdminDashboard.jsx",
  "pages/AdminPortal.jsx",
  "pages/AIEnglishTrainer.jsx",
  "pages/Courses.jsx",
  "pages/Home.jsx",
  "pages/JobAlerts.jsx",
  "pages/MockTests.jsx",
  "pages/MockTestScreen.jsx",
  "pages/ReviewQueue.jsx",
  "pages/SuperadminPortal.jsx"
];

filesToFix.forEach(relPath => {
  const filePath = path.join(rootDir, relPath);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping: ${filePath} (not found)`);
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");

  // App.jsx replacement
  if (relPath === "App.jsx") {
    content = content.replace(
      /const BACKEND_URL = \(window\.location\.hostname === 'localhost' \|\| window\.location\.hostname === '127\.0\.0\.1' \|\| window\.location\.hostname\.startsWith\('192\.168\.'\) \|\| window\.location\.hostname\.startsWith\('10\.'\) \|\| window\.location\.hostname\.startsWith\('172\.'\)\)\r?\n\s*\? \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\)\r?\n\s*: "";/g,
      `const BACKEND_URL = import.meta.env.VITE_API_URL || ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.startsWith('192.168.') || window.location.hostname.startsWith('10.') || window.location.hostname.startsWith('172.'))
  ? (window.location.protocol + "//" + window.location.hostname + ":5000")
  : "");`
    );
  }

  // AdminDashboard.jsx replacement
  if (relPath === "pages/AdminDashboard.jsx") {
    content = content.replace(
      /const BACKEND_URL = window\.location\.port === "5000"\r?\n\s*\? ""\r?\n\s*: \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\);/g,
      `const BACKEND_URL = import.meta.env.VITE_API_URL || (window.location.port === "5000"
    ? ""
    : (window.location.protocol + "//" + window.location.hostname + ":5000"));`
    );
  }

  // AdminPortal.jsx, AIEnglishTrainer.jsx, Home.jsx, JobAlerts.jsx, SuperadminPortal.jsx replacements
  content = content.replace(
    /const BACKEND_URL = window\.location\.hostname === 'localhost' \|\| window\.location\.hostname === '127\.0\.0\.1' \? \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\) : "";/g,
    `const BACKEND_URL = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? (window.location.protocol + "//" + window.location.hostname + ":5000") : "");`
  );

  // Courses.jsx, MockTests.jsx, MockTestScreen.jsx replacements
  content = content.replace(
    /const BACKEND_URL = \(window\.location\.hostname === 'localhost' \|\| window\.location\.hostname === '127\.0\.0\.1' \|\| window\.location\.hostname\.startsWith\('192\.168\.'\) \|\| window\.location\.hostname\.startsWith\('10\.'\) \|\| window\.location\.hostname\.startsWith\('172\.'\)\)\r?\n\s*\? \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\)\r?\n\s*: "";/g,
    `const BACKEND_URL = import.meta.env.VITE_API_URL || ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.startsWith('192.168.') || window.location.hostname.startsWith('10.') || window.location.hostname.startsWith('172.'))
  ? (window.location.protocol + "//" + window.location.hostname + ":5000")
  : "");`
  );

  content = content.replace(
    /const BACKEND_URL = \(window\.location\.hostname === 'localhost' \|\| window\.location\.hostname === '127\.0\.0\.1' \|\| window\.location\.hostname\.startsWith\('192\.168\.'\) \|\| window\.location\.hostname\.startsWith\('10\.'\) \|\| window\.location\.hostname\.startsWith\('172\.'\)\)\r?\n\s*\? \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\)\r?\n\s*: "";/g,
    `const BACKEND_URL = import.meta.env.VITE_API_URL || ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.startsWith('192.168.') || window.location.hostname.startsWith('10.') || window.location.hostname.startsWith('172.'))
  ? (window.location.protocol + "//" + window.location.hostname + ":5000")
  : "");`
  );

  // ReviewQueue.jsx replacement
  if (relPath === "pages/ReviewQueue.jsx") {
    content = content.replace(
      /const BACKEND_URL = window\.location\.hostname === 'localhost' \|\| window\.location\.hostname === '127\.0\.0\.1'\s*\r?\n\s*\? \(window\.location\.protocol \+ "\/\/" \+ window\.location\.hostname \+ ":5000"\)\s*\r?\n\s*: "";/g,
      `const BACKEND_URL = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? (window.location.protocol + "//" + window.location.hostname + ":5000") 
    : "");`
    );
  }

  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Successfully patched: ${relPath}`);
});
