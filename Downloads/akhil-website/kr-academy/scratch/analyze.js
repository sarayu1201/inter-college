const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, '..', 'server.js');
const serverContent = fs.readFileSync(serverPath, 'utf8');

// Find all routes (app.get, app.post, etc.)
const routeRegex = /app\.(get|post|put|delete)\(['"]([^'"]+)['"]/g;
let match;
const routes = [];
while ((match = routeRegex.exec(serverContent)) !== null) {
  routes.push(`${match[1].toUpperCase()} ${match[2]}`);
}

console.log('--- FOUND ROUTES ---');
console.log(routes.join('\n'));
console.log('Total routes:', routes.length);

// Check for security vulnerabilities or hardcoded credentials
console.log('\n--- SECURITY & SAAS CHECK ---');
const keywords = [
  'password', 'hash', 'bcrypt', 'crypto', 'jwt', 'token', 'auth', 
  'stripe', 'payment', 'paypal', 'razorpay', 'price', 'plan', 'tier',
  'subscription', 'tenant', 'organization', 'role', 'session', 'cookie',
  'admin', 'superadmin', 'cors', 'helmet', 'ssl', 'https', 'env'
];

keywords.forEach(kw => {
  const count = (serverContent.match(new RegExp(kw, 'gi')) || []).length;
  console.log(`Keyword '${kw}': ${count} occurrences`);
});
