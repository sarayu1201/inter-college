const { spawn } = require('child_process');

async function main() {
  console.log("Launching headless Chrome on port 9222...");
  const chrome = spawn("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", [
    "--headless",
    "--disable-gpu",
    "--remote-debugging-port=9222",
    "http://localhost:3000"
  ]);

  // Wait for Chrome to boot
  await new Promise(resolve => setTimeout(resolve, 3000));

  try {
    // Get targets list
    const res = await fetch("http://127.0.0.1:9222/json");
    if (!res.ok) {
      throw new Error(`Failed to fetch targets from remote debugger: ${res.statusText}`);
    }
    const targets = await res.json();
    const pageTarget = targets.find(t => t.url.includes("localhost:3000"));
    
    if (!pageTarget) {
      console.error("Could not find active target page for localhost:3000. Targets found:", targets);
      chrome.kill();
      process.exit(1);
    }

    const wsUrl = pageTarget.webSocketDebuggerUrl;
    console.log(`Connecting to page target WebSocket: ${wsUrl}`);

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("WebSocket connected. Enabling Runtime domain...");
      ws.send(JSON.stringify({ id: 1, method: "Runtime.enable" }));
      ws.send(JSON.stringify({ id: 2, method: "Log.enable" }));
      ws.send(JSON.stringify({ id: 3, method: "Console.enable" }));
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === 10) {
        console.log("[DOM EVALUATE RESULT]", msg.result ? msg.result.result.value : msg);
        return;
      }
      
      // Print console API calls
      if (msg.method === "Runtime.consoleAPICalled") {
        const type = msg.params.type;
        const args = msg.params.args.map(arg => arg.value || JSON.stringify(arg));
        console.log(`[BROWSER CONSOLE - ${type.toUpperCase()}]`, ...args);
      }
      
      // Print uncaught exceptions
      if (msg.method === "Runtime.exceptionThrown") {
        const details = msg.params.exceptionDetails;
        console.error(`[BROWSER EXCEPTION] ${details.text} at line ${details.lineNumber}:${details.columnNumber}`, details.exception);
      }

      // Print generic log entries
      if (msg.method === "Log.entryAdded") {
        const entry = msg.params.entry;
        console.log(`[BROWSER LOG] [${entry.level.toUpperCase()}] ${entry.text} ${entry.url ? `(URL: ${entry.url})` : ''}`);
      }
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    // Wait 4 seconds for React to mount, then check DOM
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    // Evaluate DOM content
    console.log("Evaluating #root content...");
    ws.send(JSON.stringify({
      id: 10,
      method: "Runtime.evaluate",
      params: {
        expression: "document.getElementById('root') ? document.getElementById('root').innerHTML : 'ROOT_NOT_FOUND'"
      }
    }));

    // Wait another second to receive the response
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Finishing inspection...");
    ws.close();

  } catch (err) {
    console.error("Inspection failed:", err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}

main();
