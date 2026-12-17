const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const mongoose = require("mongoose");

const ROOT_DIR = path.resolve(__dirname, "..");

function validPayload(overrides = {}) {
    return {
        subscriberName: "Rahul Sharma",
        email: "rahul@gmail.com",
        phone: "9876543210",
        subscriptionType: "Basic",
        startDate: "2026-06-01",
        expiryDate: "2027-06-01",
        paymentStatus: "Paid",
        subscriptionStatus: "Active",
        ...overrides
    };
}

async function runEngine1Tests({ baseUrl, testDbUri, serverLogs }) {
    const results = new Map();

    const record = (id, fn) => async () => {
        try {
            const detail = await fn();
            results.set(id, { status: "Pass", actual: detail });
        } catch (err) {
            results.set(id, { status: "Fail", actual: err.message });
        }
    };

    // Connect mongoose directly to test DB for DB-level inspection & cleanup
    const conn = await mongoose.createConnection(testDbUri).asPromise();
    const col = conn.collection("subscriptions");

    // TC001: Start backend with MongoDB running (verify nodemon dev startup on test port)
    await record("TC001", async () => {
        const nodemonBin = path.join(
            ROOT_DIR,
            "node_modules",
            ".bin",
            process.platform === "win32" ? "nodemon.cmd" : "nodemon"
        );
        const devProc = spawn(
            nodemonBin,
            ["--exitcrash", "server.js"],
            {
                cwd: ROOT_DIR,
                shell: process.platform === "win32",
                env: { ...process.env, PORT: "5056", MONGO_URI: testDbUri },
                stdio: ["ignore", "pipe", "pipe"]
            }
        );

        let out = "";
        let errOut = "";
        devProc.stdout.on("data", (d) => (out += d.toString()));
        devProc.stderr.on("data", (d) => (errOut += d.toString()));

        for (let i = 0; i < 40; i++) {
            if (
                out.includes("MongoDB Connected Successfully") &&
                out.includes("Server running on port 5056")
            ) {
                break;
            }
            await new Promise((r) => setTimeout(r, 250));
        }

        try {
            if (process.platform === "win32") {
                spawn("taskkill", ["/pid", String(devProc.pid), "/t", "/f"], {
                    stdio: "ignore"
                });
            } else {
                devProc.kill("SIGKILL");
            }
        } catch (e) {
            // ignore
        }

        assert(
            out.includes("MongoDB Connected Successfully"),
            `Expected MongoDB Connected log, got stdout="${out}" stderr="${errOut}"`
        );
        assert(
            out.includes("Server running on port 5056"),
            "Expected server startup log"
        );
        return "nodemon started server and logged 'MongoDB Connected Successfully' & 'Server running on port 5056'.";
    })();

    // TC002: Start backend with MongoDB unavailable
    await record("TC002", async () => {
        const badProc = spawn("node", ["server.js"], {
            cwd: ROOT_DIR,
            env: {
                ...process.env,
                PORT: "5057",
                MONGO_URI:
                    "mongodb://127.0.0.1:27099/unreachable_db?serverSelectionTimeoutMS=1000"
            },
            stdio: ["ignore", "pipe", "pipe"]
        });

        let out = "";
        let err = "";
        badProc.stdout.on("data", (d) => (out += d.toString()));
        badProc.stderr.on("data", (d) => (err += d.toString()));

        const exitCode = await new Promise((resolve) => {
            const timer = setTimeout(() => {
                badProc.kill("SIGKILL");
                resolve(-1);
            }, 8000);
            badProc.on("exit", (code) => {
                clearTimeout(timer);
                resolve(code);
            });
        });

        assert(
            err.includes("MongoDB Connection Failed"),
            `Expected failure log, got stderr="${err}"`
        );
        assert(
            !out.includes("MongoDB Connected Successfully"),
            "Should not report DB ready"
        );
        assert.notStrictEqual(exitCode, 0, "Should exit with non-zero code");
        return `Logged 'MongoDB Connection Failed' on stderr and exited with code ${exitCode}.`;
    })();

    // TC003: Verify database name in .env and MongoDB
    await record("TC003", async () => {
        const envText = fs.readFileSync(path.join(ROOT_DIR, ".env"), "utf8");
        assert(
            envText.includes("SubscriptionRenewalRegister"),
            ".env MONGO_URI does not reference SubscriptionRenewalRegister"
        );
        const adminDb = conn.db.admin();
        const dbList = await adminDb.listDatabases();
        const names = dbList.databases.map((d) => d.name);
        assert(
            names.includes("SubscriptionRenewalRegister"),
            `Expected SubscriptionRenewalRegister in MongoDB databases (${names.join(", ")})`
        );
        return ".env configures SubscriptionRenewalRegister and database exists in MongoDB.";
    })();

    // Clear test collection before CRUD/Schema tests
    await col.deleteMany({});

    // TC004: Create subscription with all required fields
    let createdId = null;
    await record("TC004", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload())
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert(body.data && body.data._id, "Missing generated _id");
        createdId = body.data._id;
        return `HTTP 201 returned saved record with _id=${createdId}.`;
    })();

    // TC005: Reject missing subscriber name
    await record("TC005", async () => {
        const p = validPayload();
        delete p.subscriberName;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.success, false);
        return `HTTP 400 rejected with message: "${body.message}".`;
    })();

    // TC006: Reject blank subscriber name
    await record("TC006", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriberName: "   " }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.success, false);
        return `HTTP 400 rejected whitespace-only name: "${body.message}".`;
    })();

    // TC007: Reject missing email
    await record("TC007", async () => {
        const p = validPayload();
        delete p.email;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        assert.strictEqual(res.status, 400);
        return "HTTP 400 rejected missing email.";
    })();

    // TC008: Normalize email case
    await record("TC008", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ email: "RAHUL@GMAIL.COM" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.email, "rahul@gmail.com");
        return `Stored email normalized to "${body.data.email}".`;
    })();

    // TC009: Trim subscriber name
    await record("TC009", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriberName: " Rahul Sharma " }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.subscriberName, "Rahul Sharma");
        return `Stored subscriberName trimmed to "${body.data.subscriberName}".`;
    })();

    // TC010: Reject missing phone
    await record("TC010", async () => {
        const p = validPayload();
        delete p.phone;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        assert.strictEqual(res.status, 400);
        return "HTTP 400 rejected missing phone.";
    })();

    // TC011: Reject missing subscription type
    await record("TC011", async () => {
        const p = validPayload();
        delete p.subscriptionType;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        assert.strictEqual(res.status, 400);
        return "HTTP 400 rejected missing subscriptionType.";
    })();

    // TC012: Reject missing start date
    await record("TC012", async () => {
        const p = validPayload();
        delete p.startDate;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        assert.strictEqual(res.status, 400);
        return "HTTP 400 rejected missing startDate.";
    })();

    // TC013: Reject missing expiry date
    await record("TC013", async () => {
        const p = validPayload();
        delete p.expiryDate;
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        assert.strictEqual(res.status, 400);
        return "HTTP 400 rejected missing expiryDate.";
    })();

    // TC014: Reject invalid payment enum
    await record("TC014", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ paymentStatus: "Pending" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.success, false);
        return `HTTP 400 rejected paymentStatus=Pending: "${body.message}".`;
    })();

    // TC015: Reject invalid subscription enum
    await record("TC015", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriptionStatus: "Paused" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.success, false);
        return `HTTP 400 rejected subscriptionStatus=Paused: "${body.message}".`;
    })();

    // TC016, TC017, TC018: Defaults & timestamps
    await record("TC016", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${createdId}`);
        const body = await res.json();
        assert.strictEqual(body.data.eligibilityStatus, "Needs Correction");
        return `Default eligibilityStatus is "${body.data.eligibilityStatus}".`;
    })();

    await record("TC017", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${createdId}`);
        const body = await res.json();
        assert(
            body.data.eligibilityReason && body.data.eligibilityReason.length > 0,
            "Missing default eligibilityReason"
        );
        return `Default eligibilityReason stored: "${body.data.eligibilityReason}".`;
    })();

    await record("TC018", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${createdId}`);
        const body = await res.json();
        assert(body.data.createdAt && body.data.updatedAt, "Missing timestamps");
        return `createdAt=${body.data.createdAt}, updatedAt=${body.data.updatedAt}.`;
    })();

    // Reset DB and test TC019-TC025 cleanly
    await col.deleteMany({});

    // TC019: Add valid Basic
    let basicId = null;
    await record("TC019", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriptionType: "Basic" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.subscriptionType, "Basic");
        basicId = body.data._id;
        return `HTTP 201 created Basic subscription (_id=${basicId}).`;
    })();

    // TC020: Add valid Standard
    let standardId = null;
    await record("TC020", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriptionType: "Standard", email: "std@gmail.com" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.subscriptionType, "Standard");
        standardId = body.data._id;
        return `HTTP 201 created Standard subscription (_id=${standardId}).`;
    })();

    // TC021: Add valid Premium
    let premiumId = null;
    await record("TC021", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(validPayload({ subscriptionType: "Premium", email: "prem@gmail.com" }))
        });
        const body = await res.json();
        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.subscriptionType, "Premium");
        premiumId = body.data._id;
        return `HTTP 201 created Premium subscription (_id=${premiumId}).`;
    })();

    // TC022: Reject empty request body
    await record("TC022", async () => {
        const beforeCount = await col.countDocuments();
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
        const afterCount = await col.countDocuments();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(afterCount, beforeCount);
        return "HTTP 400 returned for {}; record count unchanged.";
    })();

    // TC023: Reject malformed JSON
    await record("TC023", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{name:}"
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.message, "Invalid JSON payload");
        const ping = await fetch(`${baseUrl}/subscriptions`);
        assert.strictEqual(ping.status, 200);
        return "HTTP 400 returned 'Invalid JSON payload' and server remained healthy.";
    })();

    // TC024: Get all when 3 records exist
    await record("TC024", async () => {
        const res = await fetch(`${baseUrl}/subscriptions`);
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.count, 3);
        assert.strictEqual(body.data.length, 3);
        return "HTTP 200 returned count=3 and 3 records.";
    })();

    // TC025: Get all when database is empty
    await record("TC025", async () => {
        await col.deleteMany({});
        const res = await fetch(`${baseUrl}/subscriptions`);
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.count, 0);
        assert.deepStrictEqual(body.data, []);
        return "HTTP 200 returned count=0 and empty data array.";
    })();

    // Seed one record for TC026 - TC035
    const seedRes = await fetch(`${baseUrl}/subscriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validPayload())
    });
    const seedBody = await seedRes.json();
    const targetId = seedBody.data._id;
    const unknownValidId = new mongoose.Types.ObjectId().toString();

    // TC026: Get existing record by ID
    await record("TC026", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`);
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.data._id, targetId);
        return `HTTP 200 returned matching record for _id=${targetId}.`;
    })();

    // TC027: Get unknown record by ID
    await record("TC027", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${unknownValidId}`);
        const body = await res.json();
        assert.strictEqual(res.status, 404);
        assert.strictEqual(body.message, "Subscription not found");
        return `HTTP 404 returned "${body.message}".`;
    })();

    // TC028: Get record with malformed ID
    await record("TC028", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/abc`);
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.message, "Invalid subscription ID");
        return `HTTP 400 returned "${body.message}" without crash.`;
    })();

    // TC029: Update payment status
    await record("TC029", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentStatus: "Unpaid" })
        });
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.data.paymentStatus, "Unpaid");
        return "PUT updated paymentStatus to Unpaid and persisted.";
    })();

    // TC030: Update subscriber name
    await record("TC030", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subscriberName: "Anita Rao" })
        });
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.data.subscriberName, "Anita Rao");
        return "PUT updated subscriberName to Anita Rao and persisted.";
    })();

    // TC031: Reject invalid enum during update
    await record("TC031", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentStatus: "Pending" })
        });
        const body = await res.json();
        assert.strictEqual(res.status, 400);
        assert.strictEqual(body.success, false);
        return `PUT rejected paymentStatus=Pending with HTTP 400: "${body.message}".`;
    })();

    // TC032: Update nonexistent record
    await record("TC032", async () => {
        const before = await col.countDocuments();
        const res = await fetch(`${baseUrl}/subscriptions/${unknownValidId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subscriberName: "Ghost" })
        });
        const after = await col.countDocuments();
        assert.strictEqual(res.status, 404);
        assert.strictEqual(after, before);
        return "HTTP 404 returned for unknown ID; no record created.";
    })();

    // TC033: Delete existing record
    await record("TC033", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`, {
            method: "DELETE"
        });
        const body = await res.json();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body.message, "Subscription deleted successfully");
        return `HTTP 200 returned "${body.message}".`;
    })();

    // TC034: Delete nonexistent record
    await record("TC034", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${unknownValidId}`, {
            method: "DELETE"
        });
        assert.strictEqual(res.status, 404);
        return "HTTP 404 returned when deleting unknown ID.";
    })();

    // TC035: Confirm deletion persists
    await record("TC035", async () => {
        const res = await fetch(`${baseUrl}/subscriptions/${targetId}`);
        assert.strictEqual(res.status, 404);
        return "Subsequent GET on deleted ID returned HTTP 404.";
    })();

    await col.deleteMany({});
    await conn.close();
    return results;
}

module.exports = { runEngine1Tests };
