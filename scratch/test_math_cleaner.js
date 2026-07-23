// Test math cleaner logic
const cleanAndEnsureMathDelimiters = (text) => {
  if (!text) return "";
  
  let str = String(text);

  // 1. Normalize multiple backslashes (e.g. \\ or \\\\ -> \)
  str = str.replace(/\\+/g, '\\');

  // 2. Fix broken delimiters inside fraction and math syntax (e.g. \(\frac{\) or \(}{61})
  str = str.replace(/\\frac{\\\)/g, '\\frac{');
  str = str.replace(/\\\(\}{/g, '}{');
  str = str.replace(/\\text\{\s*of\s*\}\\\)/g, '\\text{ of }');
  str = str.replace(/\\\(\s*\\%/g, '\\%');
  str = str.replace(/\}{\\\)/g, '}{');
  str = str.replace(/\\\(\}/g, '}');
  str = str.replace(/\^\\\)/g, '^');

  // Merge adjacent math blocks that were split by non-alphabetic math connectors or "of"
  str = str.replace(/\\\)\s*([^\)]*?)\s*\\\(/g, (match, p1) => {
    let cleaned = p1
      .replace(/\\text\s*\{\s*of\s*\}/g, '')
      .replace(/\\text\s*\{\s*is\s*\}/g, '')
      .replace(/\\frac/g, '')
      .replace(/\\div/g, '')
      .replace(/\\times/g, '')
      .replace(/\\sqrt/g, '')
      .replace(/\\left/g, '')
      .replace(/\\right/g, '')
      .replace(/\bof\b/g, '')
      .replace(/\bis\b/g, '');
      
    if (/[a-zA-Z]{2,}/.test(cleaned)) {
      return match;
    }
    return p1;
  });

  // Pull trailing math operators/symbols at the end of a math block inside it
  str = str.replace(/\\\)\s*([\^_\d\+\-\*\/%]+)/g, '$1\\)');

  // 3. Convert \( and \) to $
  str = str.replace(/\\\(/g, '$').replace(/\\\)/g, '$');
  // Convert \[ and \] to $$
  str = str.replace(/\\\[/g, '$$').replace(/\\\]/g, '$$');

  // 4. Clean up multiple consecutive dollar signs (like $$$$$$ -> $)
  str = str.replace(/\${3,}/g, '$');

  return str;
};

// Test cases
const test1 = "\\(120 \\times 20 \\div\\)5 - 80 = ?\\(\\)"
const test2 = "\\(156 \\times\\)5 - 16\\(\\times 9 = ? \\times 318\\)"
const test3 = "\\(36 + 30\\)\\% \\text{ of } \\(750 - 136 = ?\\)^3"

console.log("Test 1 Result:")
console.log(cleanAndEnsureMathDelimiters(test1))
console.log("\nTest 2 Result:")
console.log(cleanAndEnsureMathDelimiters(test2))
console.log("\nTest 3 Result:")
console.log(cleanAndEnsureMathDelimiters(test3))
