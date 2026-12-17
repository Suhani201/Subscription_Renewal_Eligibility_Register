# Subscription Renewal Eligibility Register

A full-stack Node.js, Express, MongoDB, and Vanilla JS web application for managing subscriber records and validating renewal eligibility across four integrated engines:

- **Engine 1 — Database & CRUD API**: MongoDB + Mongoose schema validation and RESTful CRUD endpoints.
- **Engine 2 — Eligibility Logic Engine**: Pure rule engine (`eligibilityEngine.js`) returning `Eligible`, `Not Eligible`, or `Needs Correction` with clear reasons.
- **Engine 3 — Frontend UI**: Sidebar navigation, Dashboard summary cards, Add/Edit Subscription form, View Subscriptions table with search, edit, delete, and row-level eligibility check, plus dedicated Check Eligibility page.
- **Engine 4 — Integration, Security & Automated Verification**: End-to-end integration, input sanitization, responsive layout, and automated regression testing.

---

## Prerequisites

- **Node.js** v18+ (tested on v24.16.0)
- **MongoDB** running locally on port `27017` (or a valid MongoDB URI)
- **Python 3** (optional, used by the automated report generator to produce `.xlsx` output)

---

## Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables** in `.env` (already excluded from Git via `.gitignore`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/SubscriptionRenewalRegister
   ```

3. **Ensure MongoDB is running**, then start the server:
   - Production mode:
     ```bash
     npm start
     ```
   - Development mode (with `nodemon`):
     ```bash
     npm run dev
     ```

4. **Open the application**:
   Navigate to `http://localhost:5000` in Chrome or Edge.

---

## Running Tests

- **Run the original Engine 2 unit tests (12 cases)**:
  ```bash
  npm run test:eligibility
  ```

- **Run the full 225-case automated suite (Engines 1–4)**:
  ```bash
  npm test
  ```
  The suite runs against an isolated test database (`SubscriptionRenewalRegister_Test`) on a separate port so your production data in `SubscriptionRenewalRegister` is untouched, and generates:
  - `test-results.json`
  - `TEST_REPORT.md`
  - `Test_Results_Report.xlsx`

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api`

### 1. List All Subscriptions
- **Method & Path**: `GET /api/subscriptions`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "...",
        "subscriberName": "Rahul Sharma",
        "email": "rahul@gmail.com",
        "phone": "9876543210",
        "subscriptionType": "Basic",
        "startDate": "2026-06-01T00:00:00.000Z",
        "expiryDate": "2027-06-01T00:00:00.000Z",
        "paymentStatus": "Paid",
        "subscriptionStatus": "Active",
        "eligibilityStatus": "Needs Correction",
        "eligibilityReason": "Eligibility has not been checked yet.",
        "createdAt": "...",
        "updatedAt": "..."
      }
    ]
  }
  ```

### 2. Get Subscription by ID
- **Method & Path**: `GET /api/subscriptions/:id`
- **Responses**:
  - `200 OK`: `{ "success": true, "data": { ... } }`
  - `400 Bad Request`: `{ "success": false, "message": "Invalid subscription ID" }`
  - `404 Not Found`: `{ "success": false, "message": "Subscription not found" }`

### 3. Create Subscription
- **Method & Path**: `POST /api/subscriptions`
- **Request Body (`application/json`)**:
  ```json
  {
    "subscriberName": "Rahul Sharma",
    "email": "rahul@gmail.com",
    "phone": "9876543210",
    "subscriptionType": "Basic",
    "startDate": "2026-06-01",
    "expiryDate": "2027-06-01",
    "paymentStatus": "Paid",
    "subscriptionStatus": "Active"
  }
  ```
- **Allowed Enum Values**:
  - `paymentStatus`: `"Paid"` | `"Unpaid"`
  - `subscriptionStatus`: `"Active"` | `"Inactive"`
- **Responses**:
  - `201 Created`: `{ "success": true, "message": "Subscription added successfully", "data": { ... } }`
  - `400 Bad Request`: Validation failure or malformed JSON

### 4. Update Subscription
- **Method & Path**: `PUT /api/subscriptions/:id`
- **Request Body (`application/json`)**: Partial or full fields from the subscription schema (`runValidators: true` enabled).
- **Responses**:
  - `200 OK`: `{ "success": true, "message": "Subscription updated successfully", "data": { ... } }`
  - `400 Bad Request`: Invalid ID or validation error
  - `404 Not Found`: `{ "success": false, "message": "Subscription not found" }`

### 5. Delete Subscription
- **Method & Path**: `DELETE /api/subscriptions/:id`
- **Responses**:
  - `200 OK`: `{ "success": true, "message": "Subscription deleted successfully" }`
  - `400 Bad Request`: `{ "success": false, "message": "Invalid subscription ID" }`
  - `404 Not Found`: `{ "success": false, "message": "Subscription not found" }`

### 6. Check Renewal Eligibility (Engine 2 Integration)
- **Method & Path**: `GET /api/eligibility/:id`
- **Behavior**: Evaluates the subscription with `checkEligibility()`, persists `eligibilityStatus` and `eligibilityReason` to MongoDB, and returns the updated decision.
- **Responses**:
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": {
        "subscription": { ... },
        "eligibilityStatus": "Eligible",
        "eligibilityReason": "All renewal conditions are satisfied."
      }
    }
    ```
  - `400 Bad Request`: Invalid subscription ID
  - `404 Not Found`: Subscription not found
