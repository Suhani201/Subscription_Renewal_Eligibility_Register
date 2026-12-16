// ==========================================
// SUBSCRIPTION RENEWAL ELIGIBILITY REGISTER
// ==========================================

const API_BASE =
    window.location.port === "5000"
        ? `${window.location.origin}/api`
        : `http://${window.location.hostname || "localhost"}:5000/api`;

let allRecords = [];

function formatDateOnly(value) {
    if (!value) return "";
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.slice(0, 10);
    }
    const date = new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().slice(0, 10);
}


// ==========================================
// ADD AND EDIT SUBSCRIPTION
// ==========================================

const subscriptionForm =
    document.getElementById("subscriptionForm");

if (subscriptionForm) {

    const editId = sessionStorage.getItem("editSubscriptionId");

    let editingRecord = null;

    // LOAD EXISTING DETAILS WHEN EDITING

    async function loadEditRecord() {
        if (!editId) return;

        try {
            const response = await fetch(`${API_BASE}/subscriptions/${encodeURIComponent(editId)}`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                sessionStorage.removeItem("editSubscriptionId");
                alert(result.message || "Could not load subscription for editing.");
                return;
            }

            editingRecord = result.data;

            document.getElementById("subscriberName").value =
                editingRecord.subscriberName || "";

            document.getElementById("email").value =
                editingRecord.email || "";

            document.getElementById("phone").value =
                editingRecord.phone || "";

            document.getElementById("subscriptionType").value =
                editingRecord.subscriptionType || "";

            document.getElementById("startDate").value =
                formatDateOnly(editingRecord.startDate);

            document.getElementById("expiryDate").value =
                formatDateOnly(editingRecord.expiryDate);

            document.getElementById("paymentStatus").value =
                editingRecord.paymentStatus || "";

            document.getElementById("currentStatus").value =
                editingRecord.subscriptionStatus || "";

            const formMode = document.getElementById("formMode");
            const saveButton = document.getElementById("saveButton");

            if (formMode) {
                formMode.textContent =
                    "Edit existing subscription details.";
            }

            if (saveButton) {
                saveButton.textContent = "Save Changes";
            }
        } catch (error) {
            alert("Unable to connect to the server while loading subscription details.");
        }
    }

    loadEditRecord();


    // SAVE NEW OR UPDATED SUBSCRIPTION

    subscriptionForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const saveButton = document.getElementById("saveButton");
        if (saveButton && saveButton.disabled) return;

        const payload = {
            subscriberName: document.getElementById("subscriberName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            subscriptionType: document.getElementById("subscriptionType").value,
            startDate: document.getElementById("startDate").value,
            expiryDate: document.getElementById("expiryDate").value,
            paymentStatus: document.getElementById("paymentStatus").value,
            subscriptionStatus: document.getElementById("currentStatus").value
        };

        // DATE VALIDATION

        if (payload.expiryDate < payload.startDate) {
            alert("Expiry date cannot be before start date.");
            return;
        }

        if (saveButton) saveButton.disabled = true;

        try {
            const url = editingRecord
                ? `${API_BASE}/subscriptions/${encodeURIComponent(editingRecord._id)}`
                : `${API_BASE}/subscriptions`;

            const method = editingRecord ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                alert(result.message || "Failed to save subscription.");
                return;
            }

            alert(
                editingRecord
                    ? "Subscription updated successfully!"
                    : "Subscription saved successfully!"
            );

            sessionStorage.removeItem("editSubscriptionId");
            subscriptionForm.reset();
            window.location.href = "view-subscriptions.html";

        } catch (error) {
            alert("Unable to connect to the server. Please verify the backend is running.");
        } finally {
            if (saveButton) saveButton.disabled = false;
        }

    });
}



// ==========================================
// DISPLAY SUBSCRIPTIONS
// ==========================================

const subscriptionTable =
    document.getElementById("subscriptionTable");


function displaySubscriptions(records = allRecords) {

    if (!subscriptionTable) return;

    subscriptionTable.innerHTML = "";


    if (records.length === 0) {

        subscriptionTable.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center;padding:25px;">
                    No subscription records available.
                </td>
            </tr>
        `;

        return;
    }


    records.forEach(function(record) {

        const row = document.createElement("tr");


        const values = [
            record.subscriberName,
            record.email,
            record.phone,
            record.subscriptionType,
            formatDateOnly(record.startDate),
            formatDateOnly(record.expiryDate),
            record.paymentStatus,
            record.subscriptionStatus
        ];


        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value || "";

            cell.style.padding = "12px";

            cell.style.borderBottom = "1px solid #ddd";

            row.appendChild(cell);

        });


        // ACTION COLUMN

        const actionCell = document.createElement("td");


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.dataset.id = record._id;

        editButton.style.background = "#2563eb";

        editButton.style.color = "white";

        editButton.style.border = "none";

        editButton.style.padding = "8px 12px";

        editButton.style.borderRadius = "5px";

        editButton.style.cursor = "pointer";

        editButton.style.marginRight = "8px";

        actionCell.appendChild(editButton);


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.dataset.id = record._id;

        deleteButton.style.background = "#dc2626";

        deleteButton.style.color = "white";

        deleteButton.style.border = "none";

        deleteButton.style.padding = "8px 12px";

        deleteButton.style.borderRadius = "5px";

        deleteButton.style.cursor = "pointer";

        actionCell.appendChild(deleteButton);


        row.appendChild(actionCell);

        subscriptionTable.appendChild(row);

    });

}


async function loadSubscriptions() {
    if (!subscriptionTable) return;

    try {
        const response = await fetch(`${API_BASE}/subscriptions`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            subscriptionTable.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center;padding:25px;color:#dc2626;">
                        ${escapeHTML(result.message || "Failed to load subscription records.")}
                    </td>
                </tr>
            `;
            return;
        }

        allRecords = result.data || [];
        displaySubscriptions(allRecords);
    } catch (error) {
        subscriptionTable.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center;padding:25px;color:#dc2626;">
                    Unable to connect to the server. Please make sure the backend is running.
                </td>
            </tr>
        `;
    }
}

loadSubscriptions();



// ==========================================
// EDIT AND DELETE SUBSCRIPTION
// ==========================================

if (subscriptionTable) {

    subscriptionTable.addEventListener("click", async function(event) {

        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.id;


        // EDIT SUBSCRIPTION

        if (button.textContent === "Edit") {

            sessionStorage.setItem("editSubscriptionId", id);

            window.location.href = "add-subscription.html";

            return;
        }


        // DELETE SUBSCRIPTION

        if (button.textContent === "Delete") {

            if (button.disabled) return;

            const confirmDelete = confirm(
                "Are you sure you want to delete this subscription?"
            );

            if (confirmDelete) {
                button.disabled = true;

                try {
                    const response = await fetch(
                        `${API_BASE}/subscriptions/${encodeURIComponent(id)}`,
                        { method: "DELETE" }
                    );
                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        alert(result.message || "Failed to delete subscription.");
                        return;
                    }

                    await loadSubscriptions();
                    await updateDashboard();
                    alert("Subscription deleted successfully!");
                } catch (error) {
                    alert("Unable to connect to the server. Delete failed.");
                } finally {
                    button.disabled = false;
                }
            }
        }

    });

}



// ==========================================
// SEARCH SUBSCRIPTIONS
// ==========================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("input", function() {

        const searchText = searchInput.value.trim().toLowerCase();

        const filteredRecords = allRecords.filter(function(record) {

            return (record.subscriberName || "").toLowerCase().includes(searchText) ||
                   (record.email || "").toLowerCase().includes(searchText) ||
                   (record._id || "").toLowerCase().includes(searchText);

        });

        displaySubscriptions(filteredRecords);

    });

}



// ==========================================
// UPDATE DASHBOARD COUNTS
// ==========================================

async function updateDashboard() {

    const total = document.getElementById("totalSubscriptions");

    const active = document.getElementById("activeSubscriptions");

    const paid = document.getElementById("paidSubscriptions");


    if (!total) return;

    try {
        const response = await fetch(`${API_BASE}/subscriptions`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            return;
        }

        const records = result.data || [];

        total.textContent = records.length;

        active.textContent = records.filter(
            record => record.subscriptionStatus === "Active"
        ).length;

        paid.textContent = records.filter(
            record => record.paymentStatus === "Paid"
        ).length;
    } catch (error) {
        console.error("Dashboard load failed:", error);
    }

}

updateDashboard();



// ==========================================
// CHECK ELIGIBILITY - ENGINE 1 + ENGINE 2
// ==========================================

const eligibilityForm =
    document.getElementById("eligibilityForm");

if (eligibilityForm) {

    eligibilityForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("eligibilityEmail")
            .value.trim().toLowerCase();

        const subscriptionId = document.getElementById("subscriptionId")
            .value.trim();

        const resultBox =
            document.getElementById("eligibilityResult");

        const resultMessage =
            document.getElementById("resultMessage");

        resultBox.style.display = "block";

        if (!email && !subscriptionId) {
            resultMessage.textContent =
                "Please enter a subscriber email or subscription ID.";
            return;
        }

        try {
            let targetId = subscriptionId;

            if (!targetId) {
                const listResponse = await fetch(`${API_BASE}/subscriptions`);
                const listResult = await listResponse.json();

                if (!listResponse.ok || !listResult.success) {
                    resultMessage.textContent =
                        listResult.message || "Failed to look up subscriber records.";
                    return;
                }

                const matched = (listResult.data || []).find(function(record) {
                    return (record.email || "").toLowerCase() === email;
                });

                if (!matched) {
                    resultMessage.textContent =
                        "No subscription record found for this email address.";
                    return;
                }

                targetId = matched._id;
            }

            const response = await fetch(
                `${API_BASE}/eligibility/${encodeURIComponent(targetId)}`
            );
            const result = await response.json();

            if (!response.ok || !result.success) {
                resultMessage.textContent =
                    result.message || "No subscription record found.";
                return;
            }

            const { subscription, eligibilityStatus, eligibilityReason } = result.data;

            if (email && (subscription.email || "").toLowerCase() !== email) {
                resultMessage.textContent =
                    "The entered email does not match this Subscription ID.";
                return;
            }

            resultMessage.innerHTML = `
                <strong>Subscription ID:</strong> ${escapeHTML(subscription._id)}<br>
                <strong>Subscriber:</strong> ${escapeHTML(subscription.subscriberName)}<br>
                <strong>Email:</strong> ${escapeHTML(subscription.email)}<br>
                <strong>Subscription Type:</strong> ${escapeHTML(subscription.subscriptionType)}<br>
                <strong>Expiry Date:</strong> ${escapeHTML(formatDateOnly(subscription.expiryDate))}<br>
                <strong>Payment Status:</strong> ${escapeHTML(subscription.paymentStatus)}<br>
                <strong>Current Status:</strong> ${escapeHTML(subscription.subscriptionStatus)}<br><br>
                <strong>Eligibility Status:</strong> ${escapeHTML(eligibilityStatus)}<br>
                <strong>Reason:</strong> ${escapeHTML(eligibilityReason)}
            `;
        } catch (error) {
            resultMessage.textContent =
                "Unable to connect to the server. Please verify the backend is running.";
        }

    });


    eligibilityForm.addEventListener("reset", function() {

        document.getElementById("eligibilityResult").style.display = "none";

    });

}



// ==========================================
// SAFE HTML DISPLAY
// ==========================================

function escapeHTML(value) {

    return String(value || "").replace(/[&<>"']/g, function(char) {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];

    });

}


console.log("Integrated Subscription Renewal Eligibility Register Loaded Successfully!");
