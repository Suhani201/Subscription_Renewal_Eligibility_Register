const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

function findBrowserExecutable(browser = "chrome") {
    const candidates =
        browser === "edge"
            ? [
                  process.env.EDGE_PATH,
                  `${process.env.ProgramFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
                  `${process.env["ProgramFiles(x86)"]}\\Microsoft\\Edge\\Application\\msedge.exe`
              ]
            : browser === "firefox"
            ? [
                  process.env.FIREFOX_PATH,
                  `${process.env.ProgramFiles}\\Mozilla Firefox\\firefox.exe`,
                  `${process.env["ProgramFiles(x86)"]}\\Mozilla Firefox\\firefox.exe`
              ]
            : [
                  process.env.CHROME_PATH,
                  `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
                  `${process.env["ProgramFiles(x86)"]}\\Google\\Chrome\\Application\\chrome.exe`
              ];

    return candidates.find((p) => p && fs.existsSync(p)) || null;
}

class CdpClient {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.ws = null;
        this.nextId = 1;
        this.pending = new Map();
        this.events = new Map();
        this.consoleErrors = [];
        this.exceptions = [];
        this.networkRequests = [];
        this.dialogHandler = null;
    }

    async connect() {
        await new Promise((resolve, reject) => {
            const ws = new WebSocket(this.wsUrl);
            this.ws = ws;
            ws.addEventListener("open", () => resolve());
            ws.addEventListener("error", (err) => reject(err));
            ws.addEventListener("message", (event) => {
                const msg = JSON.parse(event.data);
                if (msg.id) {
                    const entry = this.pending.get(msg.id);
                    if (entry) {
                        this.pending.delete(msg.id);
                        if (msg.error) {
                            entry.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
                        } else {
                            entry.resolve(msg.result);
                        }
                    }
                } else if (msg.method) {
                    this.handleEvent(msg.method, msg.params);
                }
            });
        });

        await this.send("Page.enable");
        await this.send("Runtime.enable");
        await this.send("DOM.enable");
        await this.send("Network.enable");
    }

    handleEvent(method, params) {
        if (method === "Runtime.consoleAPICalled" && params.type === "error") {
            const text = (params.args || [])
                .map((a) => a.value ?? a.description ?? "")
                .join(" ");
            this.consoleErrors.push(text);
        } else if (method === "Runtime.exceptionThrown") {
            this.exceptions.push(
                params.exceptionDetails?.exception?.description ||
                    params.exceptionDetails?.text ||
                    "Uncaught exception"
            );
        } else if (method === "Network.requestWillBeSent") {
            this.networkRequests.push({
                url: params.request?.url,
                method: params.request?.method
            });
        } else if (method === "Page.javascriptDialogOpening") {
            const accept = this.dialogHandler
                ? Boolean(this.dialogHandler(params))
                : true;
            this.send("Page.handleJavaScriptDialog", { accept }).catch(() => {});
        }

        const listeners = this.events.get(method) || [];
        for (const fn of listeners) fn(params);
    }

    send(method, params = {}) {
        return new Promise((resolve, reject) => {
            const id = this.nextId++;
            this.pending.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }

    clearLogs() {
        this.consoleErrors = [];
        this.exceptions = [];
        this.networkRequests = [];
    }

    async navigate(url, waitMs = 450) {
        const loaded = new Promise((resolve) => {
            const handler = () => {
                const arr = this.events.get("Page.loadEventFired") || [];
                this.events.set(
                    "Page.loadEventFired",
                    arr.filter((f) => f !== handler)
                );
                resolve();
            };
            const arr = this.events.get("Page.loadEventFired") || [];
            arr.push(handler);
            this.events.set("Page.loadEventFired", arr);
        });

        await this.send("Page.navigate", { url });
        await Promise.race([
            loaded,
            new Promise((r) => setTimeout(r, 5000))
        ]);
        await new Promise((r) => setTimeout(r, waitMs));
    }

    async reload(waitMs = 450) {
        const loaded = new Promise((resolve) => {
            const handler = () => {
                const arr = this.events.get("Page.loadEventFired") || [];
                this.events.set(
                    "Page.loadEventFired",
                    arr.filter((f) => f !== handler)
                );
                resolve();
            };
            const arr = this.events.get("Page.loadEventFired") || [];
            arr.push(handler);
            this.events.set("Page.loadEventFired", arr);
        });
        await this.send("Page.reload");
        await Promise.race([loaded, new Promise((r) => setTimeout(r, 5000))]);
        await new Promise((r) => setTimeout(r, waitMs));
    }

    async evaluate(expression) {
        let wrapped;
        try {
            new Function(`return (${expression})`);
            wrapped = `(async () => (${expression}))()`;
        } catch {
            wrapped = `(async () => { ${expression} })()`;
        }

        const res = await this.send("Runtime.evaluate", {
            expression: wrapped,
            returnByValue: true,
            awaitPromise: true
        });
        if (res.exceptionDetails) {
            throw new Error(
                res.exceptionDetails.exception?.description ||
                    res.exceptionDetails.text ||
                    "Evaluation error"
            );
        }
        return res.result?.value;
    }

    async setViewport(width, height, deviceScaleFactor = 1) {
        await this.send("Emulation.setDeviceMetricsOverride", {
            width,
            height,
            deviceScaleFactor,
            mobile: width <= 480
        });
    }

    async pressKey(key, code, keyCode) {
        await this.send("Input.dispatchKeyEvent", {
            type: "keyDown",
            key,
            code,
            windowsVirtualKeyCode: keyCode,
            nativeVirtualKeyCode: keyCode
        });
        await this.send("Input.dispatchKeyEvent", {
            type: "keyUp",
            key,
            code,
            windowsVirtualKeyCode: keyCode,
            nativeVirtualKeyCode: keyCode
        });
    }

    async close() {
        try {
            this.ws?.close();
        } catch (e) {
            // ignore
        }
    }
}

async function launchBrowser(browser = "chrome", port = 9222) {
    const exe = findBrowserExecutable(browser);
    if (!exe) {
        throw new Error(`${browser} executable not found`);
    }

    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `cdp-${browser}-`));
    const proc = spawn(
        exe,
        [
            `--remote-debugging-port=${port}`,
            `--user-data-dir=${userDataDir}`,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            "--window-size=1366,768",
            "about:blank"
        ],
        { stdio: "ignore" }
    );

    let pages = null;
    for (let i = 0; i < 40; i++) {
        try {
            const res = await fetch(`http://127.0.0.1:${port}/json/list`);
            const list = await res.json();
            const page = list.find((t) => t.type === "page");
            if (page && page.webSocketDebuggerUrl) {
                pages = page;
                break;
            }
        } catch (e) {
            // wait for CDP port
        }
        await new Promise((r) => setTimeout(r, 200));
    }

    if (!pages) {
        proc.kill("SIGKILL");
        throw new Error(`Timed out waiting for ${browser} CDP`);
    }

    const client = new CdpClient(pages.webSocketDebuggerUrl);
    await client.connect();

    return {
        client,
        async close() {
            await client.close();
            try {
                proc.kill("SIGKILL");
            } catch (e) {
                // ignore
            }
            await new Promise((r) => setTimeout(r, 300));
            try {
                fs.rmSync(userDataDir, { recursive: true, force: true });
            } catch (e) {
                // ignore
            }
        }
    };
}

module.exports = {
    findBrowserExecutable,
    launchBrowser
};
