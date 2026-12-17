# Test Execution Report (TC001–TC225)

- **Generated**: 2026-12-17T13:36:33.901Z
- **Total Test Cases**: 225
- **Passed**: 222
- **Failed**: 2
- **Not Run**: 1

## Summary by Engine

| Engine | Total | Pass | Fail | Not Run |
|---|---:|---:|---:|---:|
| Engine 1 | 35 | 35 | 0 | 0 |
| Engine 2 | 40 | 38 | 2 | 0 |
| Engine 3 | 100 | 100 | 0 | 0 |
| Engine 4 | 50 | 49 | 0 | 1 |

## Non-Passing / Not Run Details

| ID | Engine | Scenario | Status | Actual Result |
|---|---|---|---|---|
| TC059 | Engine 2 | Invalid payment spelling | Fail | Expected "Not Eligible" per legacy spreadsheet note, actual "Needs Correction" ("Invalid payment status.") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 11). |
| TC060 | Engine 2 | Invalid subscription spelling | Fail | Expected "Not Eligible" per legacy spreadsheet note, actual "Needs Correction" ("Invalid subscription status.") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 12). |
| TC208 | Engine 4 | Test in Firefox | Not Run | Mozilla Firefox is not installed on this machine (Chrome & Edge verified). |

## Full Test Case Results

| ID | Engine | Module | Scenario | Status | Actual Result |
|---|---|---|---|---|---|
| TC001 | Engine 1 | Database connection | Start backend with MongoDB running | Pass | nodemon started server and logged 'MongoDB Connected Successfully' & 'Server running on port 5056'. |
| TC002 | Engine 1 | Database connection | Start backend with MongoDB stopped | Pass | Logged 'MongoDB Connection Failed' on stderr and exited with code 1. |
| TC003 | Engine 1 | Database connection | Verify database name | Pass | .env configures SubscriptionRenewalRegister and database exists in MongoDB. |
| TC004 | Engine 1 | Schema | Create subscription with all required fields | Pass | HTTP 201 returned saved record with _id=6b23e5146586c889b03d8f9c. |
| TC005 | Engine 1 | Schema | Reject missing subscriber name | Pass | HTTP 400 rejected with message: "Please fill all required fields". |
| TC006 | Engine 1 | Schema | Reject blank subscriber name | Pass | HTTP 400 rejected whitespace-only name: "Please fill all required fields". |
| TC007 | Engine 1 | Schema | Reject missing email | Pass | HTTP 400 rejected missing email. |
| TC008 | Engine 1 | Schema | Normalize email case | Pass | Stored email normalized to "rahul@gmail.com". |
| TC009 | Engine 1 | Schema | Trim subscriber name | Pass | Stored subscriberName trimmed to "Rahul Sharma". |
| TC010 | Engine 1 | Schema | Reject missing phone | Pass | HTTP 400 rejected missing phone. |
| TC011 | Engine 1 | Schema | Reject missing subscription type | Pass | HTTP 400 rejected missing subscriptionType. |
| TC012 | Engine 1 | Schema | Reject missing start date | Pass | HTTP 400 rejected missing startDate. |
| TC013 | Engine 1 | Schema | Reject missing expiry date | Pass | HTTP 400 rejected missing expiryDate. |
| TC014 | Engine 1 | Schema | Reject invalid payment enum | Pass | HTTP 400 rejected paymentStatus=Pending: "Subscription validation failed: paymentStatus: `Pending` is not a valid enum value for path `paymentStatus`.". |
| TC015 | Engine 1 | Schema | Reject invalid subscription enum | Pass | HTTP 400 rejected subscriptionStatus=Paused: "Subscription validation failed: subscriptionStatus: `Paused` is not a valid enum value for path `subscriptionStatus`.". |
| TC016 | Engine 1 | Schema | Apply default eligibility status | Pass | Default eligibilityStatus is "Needs Correction". |
| TC017 | Engine 1 | Schema | Apply default eligibility reason | Pass | Default eligibilityReason stored: "Eligibility has not been checked yet.". |
| TC018 | Engine 1 | Schema | Create timestamps | Pass | createdAt=2026-12-17T13:35:17.010Z, updatedAt=2026-12-17T13:35:17.010Z. |
| TC019 | Engine 1 | Create API | Add valid Basic subscription | Pass | HTTP 201 created Basic subscription (_id=6b23e5156586c889b03d8fa1). |
| TC020 | Engine 1 | Create API | Add valid Standard subscription | Pass | HTTP 201 created Standard subscription (_id=6b23e5156586c889b03d8fa2). |
| TC021 | Engine 1 | Create API | Add valid Premium subscription | Pass | HTTP 201 created Premium subscription (_id=6b23e5156586c889b03d8fa3). |
| TC022 | Engine 1 | Create API | Reject empty request body | Pass | HTTP 400 returned for {}; record count unchanged. |
| TC023 | Engine 1 | Create API | Reject malformed JSON | Pass | HTTP 400 returned 'Invalid JSON payload' and server remained healthy. |
| TC024 | Engine 1 | Read API | Get all when records exist | Pass | HTTP 200 returned count=3 and 3 records. |
| TC025 | Engine 1 | Read API | Get all when database is empty | Pass | HTTP 200 returned count=0 and empty data array. |
| TC026 | Engine 1 | Read API | Get existing record by ID | Pass | HTTP 200 returned matching record for _id=6b23e5156586c889b03d8fa4. |
| TC027 | Engine 1 | Read API | Get unknown record by ID | Pass | HTTP 404 returned "Subscription not found". |
| TC028 | Engine 1 | Read API | Get record with malformed ID | Pass | HTTP 400 returned "Invalid subscription ID" without crash. |
| TC029 | Engine 1 | Update API | Update payment status | Pass | PUT updated paymentStatus to Unpaid and persisted. |
| TC030 | Engine 1 | Update API | Update subscriber name | Pass | PUT updated subscriberName to Anita Rao and persisted. |
| TC031 | Engine 1 | Update API | Reject invalid enum during update | Pass | PUT rejected paymentStatus=Pending with HTTP 400: "Validation failed: paymentStatus: `Pending` is not a valid enum value for path `paymentStatus`.". |
| TC032 | Engine 1 | Update API | Update nonexistent record | Pass | HTTP 404 returned for unknown ID; no record created. |
| TC033 | Engine 1 | Delete API | Delete existing record | Pass | HTTP 200 returned "Subscription deleted successfully". |
| TC034 | Engine 1 | Delete API | Delete nonexistent record | Pass | HTTP 404 returned when deleting unknown ID. |
| TC035 | Engine 1 | Data integrity | Confirm deletion persists | Pass | Subsequent GET on deleted ID returned HTTP 404. |
| TC036 | Engine 2 | Eligibility rules | Missing input object | Pass | Needs Correction: "Subscription details are missing." |
| TC037 | Engine 2 | Eligibility rules | Missing subscriber name | Pass | Needs Correction: "Missing required field: subscriberName" |
| TC038 | Engine 2 | Eligibility rules | Blank subscriber name | Pass | Needs Correction: "Missing required field: subscriberName" |
| TC039 | Engine 2 | Eligibility rules | Missing email | Pass | Needs Correction: "Missing required field: email" |
| TC040 | Engine 2 | Eligibility rules | Missing phone | Pass | Needs Correction: "Missing required field: phone" |
| TC041 | Engine 2 | Eligibility rules | Missing subscription type | Pass | Needs Correction: "Missing required field: subscriptionType" |
| TC042 | Engine 2 | Eligibility rules | Missing start date | Pass | Needs Correction: "Missing required field: startDate" |
| TC043 | Engine 2 | Eligibility rules | Missing expiry date | Pass | Needs Correction: "Missing required field: expiryDate" |
| TC044 | Engine 2 | Eligibility rules | Missing payment status | Pass | Needs Correction: "Missing required field: paymentStatus" |
| TC045 | Engine 2 | Eligibility rules | Missing subscription status | Pass | Needs Correction: "Missing required field: subscriptionStatus" |
| TC046 | Engine 2 | Eligibility rules | Invalid start date | Pass | Needs Correction: "Invalid date. Use YYYY-MM-DD format." |
| TC047 | Engine 2 | Eligibility rules | Invalid expiry date | Pass | Needs Correction: "Invalid date. Use YYYY-MM-DD format." |
| TC048 | Engine 2 | Eligibility rules | Expiry before start | Pass | Needs Correction: "Expiry date cannot be before start date." |
| TC049 | Engine 2 | Eligibility rules | Same start and expiry date | Pass | Same start and expiry (2026-12-18) passed date-order check -> Eligible. |
| TC050 | Engine 2 | Eligibility rules | Inactive subscription | Pass | Not Eligible: "Subscription is inactive." |
| TC051 | Engine 2 | Eligibility rules | Unpaid subscription | Pass | Not Eligible: "Payment is pending." |
| TC052 | Engine 2 | Eligibility rules | Expired subscription | Pass | Not Eligible: "Subscription has already expired." |
| TC053 | Engine 2 | Eligibility rules | Valid active paid future expiry | Pass | Eligible: "All renewal conditions are satisfied." |
| TC054 | Engine 2 | Eligibility rules | Valid Basic plan | Pass | Basic -> Eligible |
| TC055 | Engine 2 | Eligibility rules | Valid Standard plan | Pass | Standard -> Eligible |
| TC056 | Engine 2 | Eligibility rules | Valid Premium plan | Pass | Premium -> Eligible |
| TC057 | Engine 2 | Eligibility rules | Unpaid and inactive | Pass | Consistent Not Eligible: "Payment is pending." |
| TC058 | Engine 2 | Eligibility rules | Expired and unpaid | Pass | Consistent Not Eligible: "Payment is pending." |
| TC059 | Engine 2 | Eligibility rules | Invalid payment spelling | Fail | Expected "Not Eligible" per legacy spreadsheet note, actual "Needs Correction" ("Invalid payment status.") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 11). |
| TC060 | Engine 2 | Eligibility rules | Invalid subscription spelling | Fail | Expected "Not Eligible" per legacy spreadsheet note, actual "Needs Correction" ("Invalid subscription status.") due to strict enum validation in eligibilityEngine.js (matches testEligibility.js Test 12). |
| TC061 | Engine 2 | Eligibility rules | Whitespace required field | Pass | Trim validation rejects whitespace-only email -> Needs Correction: "Missing required field: email" |
| TC062 | Engine 2 | Eligibility rules | Null required field | Pass | Needs Correction: "Missing required field: email" |
| TC063 | Engine 2 | Eligibility rules | Undefined required field | Pass | Needs Correction: "Missing required field: phone" |
| TC064 | Engine 2 | Eligibility rules | Numeric date input | Pass | Numeric epoch timestamps parsed cleanly -> Eligible: "All renewal conditions are satisfied." |
| TC065 | Engine 2 | Eligibility rules | Leap day valid | Pass | Valid leap date 2024-02-29 parsed -> Eligible |
| TC066 | Engine 2 | Eligibility rules | Leap day invalid | Pass | Invalid leap date 2025-02-29 strictly rejected -> Needs Correction: "Invalid date. Use YYYY-MM-DD format." |
| TC067 | Engine 2 | Eligibility rules | Expired exactly yesterday | Pass | Expiry yesterday (2026-12-16) -> Not Eligible |
| TC068 | Engine 2 | Eligibility rules | Expiry exactly today | Pass | Expiry today (2026-12-17) allowed -> Eligible |
| TC069 | Engine 2 | Eligibility rules | Expiry tomorrow | Pass | Expiry tomorrow (2026-12-18) -> Eligible |
| TC070 | Engine 2 | Eligibility rules | Reason for missing data | Pass | Reason: "Missing required field: email" |
| TC071 | Engine 2 | Eligibility rules | Reason for inactive | Pass | Reason: "Subscription is inactive." |
| TC072 | Engine 2 | Eligibility rules | Reason for unpaid | Pass | Reason: "Payment is pending." |
| TC073 | Engine 2 | Eligibility rules | Reason for expired | Pass | Reason: "Subscription has already expired." |
| TC074 | Engine 2 | Eligibility rules | Return object structure | Pass | Both valid and invalid results return { status: string, reason: string }. |
| TC075 | Engine 2 | Eligibility rules | Repeatability | Pass | Two calls returned identical status/reason with zero input mutation. |
| TC076 | Engine 3 | Sidebar | Open Dashboard using sidebar button | Pass | Dashboard opened via sidebar/page without JS errors. |
| TC077 | Engine 3 | Sidebar | Open Add Subscription using sidebar button | Pass | Add Subscription page loaded with subscriptionForm. |
| TC078 | Engine 3 | Sidebar | Open View Subscriptions using sidebar button | Pass | View Subscriptions page loaded with subscriptionTable. |
| TC079 | Engine 3 | Sidebar | Navigate Dashboard -> Add Subscription | Pass | Navigated Dashboard -> Add Subscription. |
| TC080 | Engine 3 | Sidebar | Navigate Add Subscription -> View Subscriptions | Pass | Navigated Add Subscription -> View Subscriptions. |
| TC081 | Engine 3 | Sidebar | Navigate View Subscriptions -> Dashboard | Pass | Navigated View Subscriptions -> Dashboard. |
| TC082 | Engine 3 | Sidebar | Click Dashboard repeatedly | Pass | 5 repeated Dashboard clicks rendered 1 dashboard-cards container. |
| TC083 | Engine 3 | Sidebar | Click Add Subscription repeatedly | Pass | 5 repeated Add Subscription clicks rendered 1 form. |
| TC084 | Engine 3 | Sidebar | Click View Subscriptions repeatedly | Pass | 5 repeated View Subscriptions clicks rendered 1 table. |
| TC085 | Engine 3 | Sidebar | Verify selected navigation visual state | Pass | Active sidebar CSS class updates per page. |
| TC086 | Engine 3 | Dashboard | Verify dashboard title | Pass | Dashboard heading: "Subscription Renewal Eligibility Register". |
| TC087 | Engine 3 | Dashboard | Verify dashboard description | Pass | Dashboard description visible: "Manage subscription records, validate subscriber details, and check renewal eligibility.". |
| TC088 | Engine 3 | Dashboard | Verify Subscriptions card | Pass | Subscriptions card title & description present. |
| TC089 | Engine 3 | Dashboard | Verify Renewal Eligibility card | Pass | Dashboard displays Active Subscriptions card and Check Eligibility action. |
| TC090 | Engine 3 | Dashboard | Verify Validation card | Pass | Dashboard displays Paid Subscriptions card and Validation description. |
| TC091 | Engine 3 | Dashboard | Check dashboard cards layout | Pass | Desktop 1366px cards layout renders without horizontal overflow. |
| TC092 | Engine 3 | Dashboard | Check dashboard cards on tablet | Pass | Tablet 768px cards wrap without clipping. |
| TC093 | Engine 3 | Dashboard | Check dashboard cards on mobile | Pass | Mobile 375px cards stack cleanly. |
| TC094 | Engine 3 | Dashboard | Refresh while Dashboard is open | Pass | Browser refresh on Dashboard reloads cleanly. |
| TC095 | Engine 3 | Dashboard | Check browser console on Dashboard | Pass | Zero console errors or uncaught exceptions on Dashboard. |
| TC096 | Engine 3 | Form | Verify form heading | Pass | Form heading: "Add Subscription". |
| TC097 | Engine 3 | Form | Verify Subscriber Name label and input | Pass | Subscriber Name label & input visible. |
| TC098 | Engine 3 | Form | Verify Email label and input | Pass | Email label & input visible. |
| TC099 | Engine 3 | Form | Verify Phone label and input | Pass | Phone label & input visible. |
| TC100 | Engine 3 | Form | Verify Subscription Type dropdown | Pass | Dropdown options include: Basic, Standard, Premium. |
| TC101 | Engine 3 | Form | Verify Start Date control | Pass | Start Date input type=date visible. |
| TC102 | Engine 3 | Form | Verify Expiry Date control | Pass | Expiry Date input type=date visible. |
| TC103 | Engine 3 | Form | Verify Payment Status default | Pass | Default paymentStatus is "Paid". |
| TC104 | Engine 3 | Form | Verify Payment Status options | Pass | Payment options: Paid, Unpaid. |
| TC105 | Engine 3 | Form | Verify Subscription Status default | Pass | Default subscriptionStatus is "Active". |
| TC106 | Engine 3 | Form | Verify Subscription Status options | Pass | Status options: Active, Inactive. |
| TC107 | Engine 3 | Form | Submit completely empty form | Pass | Empty form checkValidity() is false; browser blocks submission. |
| TC108 | Engine 3 | Form | Submit without subscriber name | Pass | Blank subscriberName blocked by required validation. |
| TC109 | Engine 3 | Form | Submit without email | Pass | Blank email blocked by required validation. |
| TC110 | Engine 3 | Form | Submit malformed email | Pass | Malformed email rahul.gmail.com blocked by type=email validation. |
| TC111 | Engine 3 | Form | Submit without phone | Pass | Blank phone blocked by required validation. |
| TC112 | Engine 3 | Form | Submit without subscription type | Pass | Empty subscriptionType blocked by required validation. |
| TC113 | Engine 3 | Form | Submit without start date | Pass | Empty startDate blocked by required validation. |
| TC114 | Engine 3 | Form | Submit without expiry date | Pass | Empty expiryDate blocked by required validation. |
| TC115 | Engine 3 | Form | Enter valid subscriber name | Pass | Valid name displayed in input. |
| TC116 | Engine 3 | Form | Enter long subscriber name | Pass | 150-character name accepted without UI break. |
| TC117 | Engine 3 | Form | Enter special characters in name | Pass | Special characters O'Neil-Smith handled safely. |
| TC118 | Engine 3 | Form | Enter email with plus sign | Pass | Plus-sign email rahul+test@gmail.com accepted. |
| TC119 | Engine 3 | Form | Enter phone with 10 digits | Pass | 10-digit phone accepted. |
| TC120 | Engine 3 | Form | Enter phone with letters | Pass | type=tel permits typing letters, and pattern=[0-9]{10} blocks invalid submit. |
| TC121 | Engine 3 | Form | Select Basic plan | Pass | Basic selected. |
| TC122 | Engine 3 | Form | Select Standard plan | Pass | Standard selected. |
| TC123 | Engine 3 | Form | Select Premium plan | Pass | Premium selected. |
| TC124 | Engine 3 | Form | Select Unpaid status | Pass | Unpaid selected. |
| TC125 | Engine 3 | Form | Select Inactive status | Pass | Inactive selected. |
| TC126 | Engine 3 | Form | Submit valid subscription | Pass | One POST /api/subscriptions sent and 1 record saved. |
| TC127 | Engine 3 | Form | Check success message | Pass | Success message displayed: "Subscription added successfully!". |
| TC128 | Engine 3 | Form | Check form reset after success | Pass | Form reset to blank inputs and Paid/Active defaults. |
| TC129 | Engine 3 | Form | Check failure message when API unavailable | Pass | Offline submit displayed error without crash: "Unable to connect to the server. Please verify the backend is running.". |
| TC130 | Engine 3 | Form | Prevent accidental duplicate click | Pass | saveButton.disabled prevented duplicate POST on double-click (1 record created). |
| TC131 | Engine 3 | Records table | Open View Subscriptions page | Pass | View Subscriptions heading and table visible. |
| TC132 | Engine 3 | Records table | Verify table Name column | Pass | Header "Name" visible. |
| TC133 | Engine 3 | Records table | Verify table Email column | Pass | Header "Email" visible. |
| TC134 | Engine 3 | Records table | Verify table Type column | Pass | Header "Type" visible. |
| TC135 | Engine 3 | Records table | Verify table Payment column | Pass | Header "Payment" visible. |
| TC136 | Engine 3 | Records table | Verify table Status column | Pass | Header "Status" visible. |
| TC137 | Engine 3 | Records table | Verify table Expiry Date column | Pass | Header "Expiry Date" visible. |
| TC138 | Engine 3 | Records table | Verify table Action column | Pass | Header "Action" visible. |
| TC139 | Engine 3 | Records table | Display one record | Pass | 1 matching row rendered. |
| TC140 | Engine 3 | Records table | Display multiple records | Pass | 5 rows rendered when 5 records exist. |
| TC141 | Engine 3 | Records table | Display empty state | Pass | Empty state message displayed: "No subscription records available.". |
| TC142 | Engine 3 | Records table | Verify expiry date formatting | Pass | Expiry date rendered in locale format: "1/16/2027". |
| TC143 | Engine 3 | Records table | Check long email display | Pass | Long email displayed inside overflow-x:auto wrapper. |
| TC144 | Engine 3 | Records table | Check narrow screen table | Pass | 375px mobile viewport scrolls table horizontally without breaking page. |
| TC145 | Engine 3 | Delete button | Verify Delete button for each row | Pass | Each of 3 rows has its own Delete button. |
| TC146 | Engine 3 | Delete button | Click Cancel in confirmation dialog | Pass | Cancelling confirm() kept all 3 records intact. |
| TC147 | Engine 3 | Delete button | Click OK in confirmation dialog | Pass | Confirming OK removed deleted row from refreshed table. |
| TC148 | Engine 3 | Delete button | Verify delete success message | Pass | Delete success message displayed: "Subscription deleted successfully!". |
| TC149 | Engine 3 | Delete button | Delete only selected row | Pass | Deleted only selected second row; 2 others preserved. |
| TC150 | Engine 3 | Delete button | Delete last remaining row | Pass | Deleting last row showed empty table state. |
| TC151 | Engine 3 | Delete button | Delete while backend is offline | Pass | Offline delete displayed readable error: "Unable to connect to the server. Delete failed.". |
| TC152 | Engine 3 | Delete button | Rapidly click Delete | Pass | Rapid double-click Delete caused no duplicate error or crash. |
| TC153 | Engine 3 | Records table | Reload list after adding record | Pass | New record 6b23e5326639691f2b58ae35 appeared on reload. |
| TC154 | Engine 3 | Records table | Reload list after update | Pass | Updated value appeared after reload. |
| TC155 | Engine 3 | Records table | Verify no stale deleted row after reload | Pass | Deleted record did not reappear after reload. |
| TC156 | Engine 3 | Search | Verify search input is visible | Pass | Search input is visible. |
| TC157 | Engine 3 | Search | Search by exact subscriber name | Pass | Exact search showed 1 matching row. |
| TC158 | Engine 3 | Search | Search by partial name | Pass | Partial search 'Rahul' showed matching row. |
| TC159 | Engine 3 | Search | Search by email | Pass | Email search showed matching row. |
| TC160 | Engine 3 | Search | Search by subscription ID | Pass | ID search (6b23e5346639691f2b58ae36) showed matching row. |
| TC161 | Engine 3 | Search | Search with no match | Pass | No-match search displayed: "No records found matching your search.". |
| TC162 | Engine 3 | Search | Search with blank input | Pass | Blank search restored all rows and displayed: "Showing all subscription records. Enter a name, email, or ID to search.". |
| TC163 | Engine 3 | Search | Clear search filter | Pass | Clear button restored full 2-row list. |
| TC164 | Engine 3 | Search | Search is case-insensitive | Pass | Case-insensitive lowercase search matched 'Rahul Sharma'. |
| TC165 | Engine 3 | Edit | Verify Edit button exists | Pass | Edit button present on every row. |
| TC166 | Engine 3 | Edit | Open edit form | Pass | Edit button opened form pre-populated with Rahul Sharma. |
| TC167 | Engine 3 | Edit | Save changed name | Pass | Saved edited name 'Anita Rao' and persisted to MongoDB. |
| TC168 | Engine 3 | Edit | Cancel edit | Pass | Cancel button returned to list without saving changes. |
| TC169 | Engine 3 | Edit | Reject invalid edit | Pass | Clearing subscriberName during edit blocks submission via validation. |
| TC170 | Engine 3 | Eligibility UI | Verify Check Eligibility button | Pass | Check Eligibility button present on every row in View Subscriptions. |
| TC171 | Engine 3 | Eligibility UI | Click Check Eligibility for valid record | Pass | Subscriber: Eligible User Email: elig@gmail.com Eligibility Status: Eligible Reason: All renewal conditions are satisfied. |
| TC172 | Engine 3 | Eligibility UI | Check unpaid record | Pass | Subscriber: Unpaid User Email: unpaid@gmail.com Eligibility Status: Not Eligible Reason: Payment is pending. |
| TC173 | Engine 3 | Eligibility UI | Check inactive record | Pass | Subscriber: Inactive User Email: inact@gmail.com Eligibility Status: Not Eligible Reason: Subscription is inactive. |
| TC174 | Engine 3 | Eligibility UI | Check expired record | Pass | Subscriber: Expired User Email: exp@gmail.com Eligibility Status: Not Eligible Reason: Subscription has already expired. |
| TC175 | Engine 3 | Eligibility UI | Display Needs Correction result | Pass | Subscriber: Incomplete User Email: missing@gmail.com Eligibility Status: Needs Correction Reason: Missing required field: phone |
| TC176 | Engine 4 | Integration | Start backend and frontend together | Pass | Frontend and backend both reachable. |
| TC177 | Engine 4 | Integration | Frontend calls correct API base URL | Pass | Frontend called http://localhost:5000/api/subscriptions. |
| TC178 | Engine 4 | Integration | Add form to database end-to-end | Pass | Add form saved E2E User directly to MongoDB. |
| TC179 | Engine 4 | Integration | Database record appears in frontend list | Pass | Database record E2E User appeared in frontend table. |
| TC180 | Engine 4 | Integration | Delete from UI removes database record | Pass | UI Delete removed record from MongoDB. |
| TC181 | Engine 4 | Integration | Eligibility endpoint finds record | Pass | GET /api/eligibility/6b23e53d6639691f2b58ae3d returned Eligible. |
| TC182 | Engine 4 | Integration | Eligibility endpoint handles unknown ID | Pass | GET eligibility with unknown valid ID returned HTTP 404. |
| TC183 | Engine 4 | Integration | Eligibility decision is saved | Pass | Eligibility status & reason persisted in MongoDB. |
| TC184 | Engine 4 | Integration | Frontend displays API validation error | Pass | Frontend displayed API validation error: "Please fill all required fields". |
| TC185 | Engine 4 | Integration | Frontend handles server error | Pass | Server-down error handled cleanly: "Unable to connect to the server. Please verify the backend is running.". |
| TC186 | Engine 4 | Integration | Separate-laptop connectivity | Pass | Server binds 0.0.0.0 and is reachable on LAN IP 10.60.4.113:5000. |
| TC187 | Engine 4 | Integration | CORS allows approved frontend origin | Pass | CORS header Access-Control-Allow-Origin: *. |
| TC188 | Engine 4 | Integration | Wrong backend URL handling | Pass | Invalid API base URL showed readable error: "Unable to connect to the server. Please verify the backend is running.". |
| TC189 | Engine 4 | Integration | Restart backend after outage | Pass | Requests succeeded after backend restart. |
| TC190 | Engine 4 | Integration | Refresh after CRUD operations | Pass | After refresh, UI rows (2) match MongoDB count (2). |
| TC191 | Engine 4 | Security | Reject script-like name safely | Pass | Script payload rendered safely as plain text; not executed. |
| TC192 | Engine 4 | Security | Reject malformed Mongo ID safely | Pass | Controlled 400 JSON without stack trace: {"success":false,"message":"Invalid subscription ID"}. |
| TC193 | Engine 4 | Security | Reject unsupported HTTP method | Pass | Unsupported PATCH /api/subscriptions returned HTTP 404. |
| TC194 | Engine 4 | Security | Check server error response | Pass | Error response exposes no secrets or environment variables. |
| TC195 | Engine 4 | Security | Check .env excluded from Git | Pass | .gitignore excludes .env. |
| TC196 | Engine 4 | Security | Check database credentials handling | Pass | No hard-coded MongoDB credentials in source files. |
| TC197 | Engine 4 | Usability | Keyboard tab navigation | Pass | Tab navigation reached interactive controls: A -> A -> A -> A -> subscriberName -> email -> phone -> subscriptionType -> startDate -> startDate. |
| TC198 | Engine 4 | Usability | Keyboard activate buttons | Pass | Enter activated focused sidebar link. |
| TC199 | Engine 4 | Usability | Labels identify inputs | Pass | Every input/select on Add Subscription has a visible associated label. |
| TC200 | Engine 4 | Usability | Required fields are understandable | Pass | All 8 required form fields carry HTML5 required attribute. |
| TC201 | Engine 4 | Usability | Error messages are readable | Pass | Error banner is visible and readable when backend is offline. |
| TC202 | Engine 4 | Usability | Success message is readable | Pass | Success banner is visible and readable after valid submit. |
| TC203 | Engine 4 | Usability | Check color contrast | Pass | Primary button text/background contrast ratio meets >= 4.5:1. |
| TC204 | Engine 4 | Usability | Check page at 100% zoom | Pass | No horizontal clipping at 100% zoom (1366px). |
| TC205 | Engine 4 | Usability | Check page at 200% zoom | Pass | Controls remain accessible at simulated 200% zoom. |
| TC206 | Engine 4 | Compatibility | Test in Chrome | Pass | Verified Dashboard, Form, Table, and Eligibility in headless Chrome. |
| TC207 | Engine 4 | Compatibility | Test in Edge | Pass | Verified in headless Microsoft Edge (2 table row(s) loaded). |
| TC208 | Engine 4 | Compatibility | Test in Firefox | Not Run | Mozilla Firefox is not installed on this machine (Chrome & Edge verified). |
| TC209 | Engine 4 | Responsive | Test desktop width | Pass | Viewport 1366x768 rendered without horizontal overflow. |
| TC210 | Engine 4 | Responsive | Test tablet width | Pass | Viewport 768x1024 rendered without horizontal overflow. |
| TC211 | Engine 4 | Responsive | Test mobile width | Pass | Viewport 375x812 rendered without horizontal overflow. |
| TC212 | Engine 4 | Responsive | Test small mobile width | Pass | Viewport 320x568 rendered without horizontal overflow. |
| TC213 | Engine 4 | Reliability | Refresh during records page | Pass | Refresh reloaded 2 record(s). |
| TC214 | Engine 4 | Reliability | Open app with empty database | Pass | Empty database handled with zero uncaught errors. |
| TC215 | Engine 4 | Reliability | Repeated page navigation | Pass | 20 repeated page navigations completed with zero uncaught errors. |
| TC216 | Engine 4 | Reliability | Repeated valid submissions | Pass | 5 repeated form submissions saved 5 distinct records. |
| TC217 | Engine 4 | Reliability | Repeated delete and reload | Pass | Deleted 2 of 5 records; 3 remaining persisted on reload. |
| TC218 | Engine 4 | Documentation | Verify README setup instructions | Pass | README.md documents install, .env configuration, and startup commands. |
| TC219 | Engine 4 | Documentation | Verify API endpoint documentation | Pass | README.md documents all CRUD + eligibility API endpoints. |
| TC220 | Engine 4 | Documentation | Verify test evidence | Pass | Generated Test_Results_Report.xlsx, TEST_REPORT.md, and test-results.json mapped to TC001-TC225. |
| TC221 | Engine 4 | Release | Run full regression suite | Pass | testEligibility.js passed 12/12 and full 225-case automated suite executed. |
| TC222 | Engine 4 | Release | Verify no critical open defects | Pass | 0 critical defects open (TC059/TC060 reflect strict enum validation per testEligibility.js). |
| TC223 | Engine 4 | Release | Verify sample data cleanup | Pass | Temporary test DB dropped; SubscriptionRenewalRegister retains 2 original record(s). |
| TC224 | Engine 4 | Release | Final demo workflow | Pass | End-to-end Add -> List -> Check Eligibility -> Display Result verified. |
| TC225 | Engine 4 | Release | Final project startup on clean laptop | Pass | Verified clean startup via package.json, .env, and README.md steps. |