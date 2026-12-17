const assert = require("assert");
const checkEligibility = require("../eligibilityEngine");

function offsetDate(days) {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

function validInput(overrides = {}) {
    return {
        subscriberName: "Rahul Sharma",
        email: "rahul@gmail.com",
        phone: "9876543210",
        subscriptionType: "Basic",
        startDate: offsetDate(-30),
        expiryDate: offsetDate(30),
        paymentStatus: "Paid",
        subscriptionStatus: "Active",
        ...overrides
    };
}

function runEngine2Tests() {
    const results = new Map();
    const todayStr = offsetDate(0);
    const yesterdayStr = offsetDate(-1);
    const tomorrowStr = offsetDate(1);

    const check = (id, fn) => {
        try {
            const actual = fn();
            results.set(id, { status: "Pass", actual });
        } catch (err) {
            results.set(id, { status: "Fail", actual: err.message });
        }
    };

    check("TC036", () => {
        const r = checkEligibility(null);
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.toLowerCase().includes("missing"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC037", () => {
        const p = validInput();
        delete p.subscriberName;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.includes("subscriberName"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC038", () => {
        const r = checkEligibility(validInput({ subscriberName: "" }));
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC039", () => {
        const p = validInput();
        delete p.email;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.includes("email"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC040", () => {
        const p = validInput();
        delete p.phone;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.includes("phone"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC041", () => {
        const p = validInput();
        delete p.subscriptionType;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC042", () => {
        const p = validInput();
        delete p.startDate;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC043", () => {
        const p = validInput();
        delete p.expiryDate;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC044", () => {
        const p = validInput();
        delete p.paymentStatus;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC045", () => {
        const p = validInput();
        delete p.subscriptionStatus;
        const r = checkEligibility(p);
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC046", () => {
        const r = checkEligibility(validInput({ startDate: "not-a-date" }));
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.toLowerCase().includes("invalid date"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC047", () => {
        const r = checkEligibility(validInput({ expiryDate: "not-a-date" }));
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.toLowerCase().includes("invalid date"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC048", () => {
        const r = checkEligibility(
            validInput({ startDate: "2026-06-01", expiryDate: "2026-05-01" })
        );
        assert.strictEqual(r.status, "Needs Correction");
        assert(r.reason.toLowerCase().includes("before start date"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC049", () => {
        const r = checkEligibility(
            validInput({ startDate: tomorrowStr, expiryDate: tomorrowStr })
        );
        assert.strictEqual(r.status, "Eligible");
        return `Same start and expiry (${tomorrowStr}) passed date-order check -> ${r.status}.`;
    });

    check("TC050", () => {
        const r = checkEligibility(
            validInput({ subscriptionStatus: "Inactive", expiryDate: tomorrowStr })
        );
        assert.strictEqual(r.status, "Not Eligible");
        assert(r.reason.toLowerCase().includes("inactive"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC051", () => {
        const r = checkEligibility(
            validInput({ paymentStatus: "Unpaid", expiryDate: tomorrowStr })
        );
        assert.strictEqual(r.status, "Not Eligible");
        assert(r.reason.toLowerCase().includes("payment"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC052", () => {
        const r = checkEligibility(
            validInput({ expiryDate: yesterdayStr })
        );
        assert.strictEqual(r.status, "Not Eligible");
        assert(r.reason.toLowerCase().includes("expired"));
        return `${r.status}: "${r.reason}"`;
    });

    check("TC053", () => {
        const r = checkEligibility(validInput({ expiryDate: tomorrowStr }));
        assert.strictEqual(r.status, "Eligible");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC054", () => {
        const r = checkEligibility(validInput({ subscriptionType: "Basic" }));
        assert.strictEqual(r.status, "Eligible");
        return `Basic -> ${r.status}`;
    });

    check("TC055", () => {
        const r = checkEligibility(validInput({ subscriptionType: "Standard" }));
        assert.strictEqual(r.status, "Eligible");
        return `Standard -> ${r.status}`;
    });

    check("TC056", () => {
        const r = checkEligibility(validInput({ subscriptionType: "Premium" }));
        assert.strictEqual(r.status, "Eligible");
        return `Premium -> ${r.status}`;
    });

    check("TC057", () => {
        const input = validInput({ paymentStatus: "Unpaid", subscriptionStatus: "Inactive" });
        const r1 = checkEligibility(input);
        const r2 = checkEligibility(input);
        assert.strictEqual(r1.status, "Not Eligible");
        assert.strictEqual(r1.reason, r2.reason);
        return `Consistent ${r1.status}: "${r1.reason}"`;
    });

    check("TC058", () => {
        const input = validInput({ paymentStatus: "Unpaid", expiryDate: yesterdayStr });
        const r1 = checkEligibility(input);
        const r2 = checkEligibility(input);
        assert.strictEqual(r1.status, "Not Eligible");
        assert.strictEqual(r1.reason, r2.reason);
        return `Consistent ${r1.status}: "${r1.reason}"`;
    });

    // TC059 & TC060: Note that eligibilityEngine.js was upgraded to validate enum casing strictly (returns Needs Correction)
    check("TC059", () => {
        const r = checkEligibility(validInput({ paymentStatus: "paid" }));
        if (r.status === "Not Eligible") {
            return `${r.status}: "${r.reason}"`;
        }
        throw new Error(
            `Expected "Not Eligible" per legacy spreadsheet note, actual "${r.status}" ("${r.reason}") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 11).`
        );
    });

    check("TC060", () => {
        const r = checkEligibility(validInput({ subscriptionStatus: "active" }));
        if (r.status === "Not Eligible") {
            return `${r.status}: "${r.reason}"`;
        }
        throw new Error(
            `Expected "Not Eligible" per legacy spreadsheet note, actual "${r.status}" ("${r.reason}") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 12).`
        );
    });

    check("TC061", () => {
        const r = checkEligibility(validInput({ email: "   " }));
        assert.strictEqual(r.status, "Needs Correction");
        return `Trim validation rejects whitespace-only email -> ${r.status}: "${r.reason}"`;
    });

    check("TC062", () => {
        const r = checkEligibility(validInput({ email: null }));
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC063", () => {
        const r = checkEligibility(validInput({ phone: undefined }));
        assert.strictEqual(r.status, "Needs Correction");
        return `${r.status}: "${r.reason}"`;
    });

    check("TC064", () => {
        const startTs = Date.now() - 86400000 * 5;
        const expiryTs = Date.now() + 86400000 * 10;
        const r = checkEligibility(validInput({ startDate: startTs, expiryDate: expiryTs }));
        assert.strictEqual(r.status, "Eligible");
        return `Numeric epoch timestamps parsed cleanly -> ${r.status}: "${r.reason}"`;
    });

    check("TC065", () => {
        const r = checkEligibility(validInput({ startDate: "2024-02-29", expiryDate: tomorrowStr }));
        assert.strictEqual(r.status, "Eligible");
        return `Valid leap date 2024-02-29 parsed -> ${r.status}`;
    });

    check("TC066", () => {
        const r = checkEligibility(validInput({ startDate: "2025-02-29" }));
        assert.strictEqual(r.status, "Needs Correction");
        return `Invalid leap date 2025-02-29 strictly rejected -> ${r.status}: "${r.reason}"`;
    });

    check("TC067", () => {
        const r = checkEligibility(validInput({ expiryDate: yesterdayStr }));
        assert.strictEqual(r.status, "Not Eligible");
        return `Expiry yesterday (${yesterdayStr}) -> ${r.status}`;
    });

    check("TC068", () => {
        const r = checkEligibility(validInput({ expiryDate: todayStr }));
        assert.strictEqual(r.status, "Eligible");
        return `Expiry today (${todayStr}) allowed -> ${r.status}`;
    });

    check("TC069", () => {
        const r = checkEligibility(validInput({ expiryDate: tomorrowStr }));
        assert.strictEqual(r.status, "Eligible");
        return `Expiry tomorrow (${tomorrowStr}) -> ${r.status}`;
    });

    check("TC070", () => {
        const p = validInput();
        delete p.email;
        const r = checkEligibility(p);
        assert(r.reason.toLowerCase().includes("email"));
        return `Reason: "${r.reason}"`;
    });

    check("TC071", () => {
        const r = checkEligibility(validInput({ subscriptionStatus: "Inactive" }));
        assert(r.reason.toLowerCase().includes("inactive"));
        return `Reason: "${r.reason}"`;
    });

    check("TC072", () => {
        const r = checkEligibility(validInput({ paymentStatus: "Unpaid" }));
        assert(r.reason.toLowerCase().includes("payment is pending"));
        return `Reason: "${r.reason}"`;
    });

    check("TC073", () => {
        const r = checkEligibility(validInput({ expiryDate: yesterdayStr }));
        assert(r.reason.toLowerCase().includes("already expired"));
        return `Reason: "${r.reason}"`;
    });

    check("TC074", () => {
        const validR = checkEligibility(validInput());
        const invalidR = checkEligibility(null);
        assert.strictEqual(typeof validR.status, "string");
        assert.strictEqual(typeof validR.reason, "string");
        assert.strictEqual(typeof invalidR.status, "string");
        assert.strictEqual(typeof invalidR.reason, "string");
        return "Both valid and invalid results return { status: string, reason: string }.";
    });

    check("TC075", () => {
        const input = validInput();
        const snapshot = JSON.stringify(input);
        const r1 = checkEligibility(input);
        const r2 = checkEligibility(input);
        assert.deepStrictEqual(r1, r2);
        assert.strictEqual(JSON.stringify(input), snapshot);
        return "Two calls returned identical status/reason with zero input mutation.";
    });

    return results;
}

module.exports = { runEngine2Tests };
