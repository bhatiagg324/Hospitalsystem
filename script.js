const API = "http://localhost:3000";
let allPatients = [];
let allAppointments = [];
let allTreatments   = [];
let allBilling      = [];
let allDoctors      = [];

let appointmentPage = 1;
let treatmentPage   = 1;
let billingPage     = 1;
let doctorPage      = 1;
let patientPage = 1;
const PAGE_SIZE = 10;
/* ================= AUTH ================= */
function getToken() {
    return localStorage.getItem("token");
}
function buildPagination(containerId, currentPage, totalItems, gotoFn) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const start = (currentPage - 1) * PAGE_SIZE;
    let btns = "";
    btns += `<button class="pg-btn" onclick="${gotoFn}(${currentPage - 1})" ${currentPage === 1 ? "disabled style='opacity:0.3'" : ""}>&#8249;</button>`;
    for (let i = 1; i <= totalPages; i++) {
        if (totalPages > 7 && i > 3 && i < totalPages - 1 && Math.abs(i - currentPage) > 1) {
            if (i === 4) btns += `<span style="color:#555;padding:0 4px;line-height:30px">&#8230;</span>`;
            continue;
        }
        btns += `<button class="pg-btn ${i === currentPage ? "active" : ""}" onclick="${gotoFn}(${i})">${i}</button>`;
    }
    btns += `<button class="pg-btn" onclick="${gotoFn}(${currentPage + 1})" ${currentPage === totalPages ? "disabled style='opacity:0.3'" : ""}>&#8250;</button>`;
    el.innerHTML = `
        <div class="pg-info">Showing ${Math.min(start+1,totalItems)}–${Math.min(start+PAGE_SIZE,totalItems)} of ${totalItems}</div>
        <div class="pg-btns">${btns}</div>`;
}

function emptyState(icon, msg, colspan) {
    return `<tr><td colspan="${colspan}"><div class="empty-state"><div class="empty-state-icon">${icon}</div>${msg}</div></td></tr>`;
}

function checkAuth() {
    if (!getToken()) {
        window.location = "login.html";
    }
    // Show role info in sidebar
    const role = localStorage.getItem("role") || "User";
    const el = document.getElementById("userRole");
    if (el) el.textContent = role;
    const avatar = document.getElementById("userAvatar");
    if (avatar) avatar.textContent = role.substring(0,2).toUpperCase();
}



function setActive(btn) {
    document.querySelectorAll(".sidebar button").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
}

/* ================= NAVIGATION ================= */
function showDashboard(btn) {
    setActive(btn);

    document.querySelectorAll(".section").forEach(s => s.classList.remove("show"));
    document.querySelectorAll(".form-section").forEach(f => f.classList.remove("active"));

    document.getElementById("dashboard").classList.add("show");
    document.getElementById("filters").style.display = "none";

    closeSidebar();
}

function showSection(id, btn) {
    setActive(btn);

    document.getElementById("dashboard").classList.remove("show");
    document.getElementById("filters").style.display = "flex";

    document.querySelectorAll(".form-section").forEach(f => f.classList.remove("active"));
    document.querySelectorAll(".section").forEach(s => s.classList.remove("show"));

    document.getElementById(id).classList.add("show");

    closeSidebar();
}

function showForm(id, btn) {
    setActive(btn);

    document.getElementById("dashboard").classList.remove("show");
    document.getElementById("filters").style.display = "none";

    document.querySelectorAll(".section").forEach(s => s.classList.remove("show"));
    document.querySelectorAll(".form-section").forEach(f => f.classList.remove("active"));

    document.getElementById(id).classList.add("active");

    closeSidebar();
}
/* ================= PATIENTS TABLE ================= */
function getInitials(name) {
    return name.split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
}

function guessGender(name) {
    const femaleEndings = ["a", "i", "ia", "iya", "na", "ta", "ra"];
    const lower = name.split(" ")[0].toLowerCase();
    return femaleEndings.some(e => lower.endsWith(e)) ? "female" : "male";
}

function renderPatients() {
    const query = (document.getElementById("patientSearch")?.value || "").toLowerCase();

    const filtered = allPatients.filter(x =>
        x.Name.toLowerCase().includes(query) ||
        String(x.Patient_ID).includes(query)
    );

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (patientPage > totalPages) patientPage = totalPages;

    const start = (patientPage - 1) * PAGE_SIZE;
    const page = filtered.slice(start, start + PAGE_SIZE);

    if (page.length === 0) {
        document.getElementById("t1").innerHTML = `
            <tr><td colspan="5">
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    No patients found
                </div>
            </td></tr>
        `;
    } else {
        document.getElementById("t1").innerHTML = `
            <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Phone</th>
                <th>Actions</th>
            </tr>
            ${page.map(x => {
                const gender = guessGender(x.Name);
                const initials = getInitials(x.Name);
                return `
                    <tr>
                        <td>
                            <div class="patient-cell">
                                <div class="p-avatar ${gender}">${initials}</div>
                                <div>
                                    <div class="p-name">${x.Name}</div>
                                    <div class="p-id">#P-${String(x.Patient_ID).padStart(3,"0")}</div>
                                </div>
                            </div>
                        </td>
                        <td>${x.Age}</td>
                        <td>${x.Phone || "—"}</td>
                        <td>
                            <div class="action-btns">
                                <button class="act-btn" title="View">👁</button>
                                <button class="act-btn danger" onclick="deletePatient(${x.Patient_ID})" title="Delete">🗑</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join("")}
        `;
    }

    // pagination
    const pgEl = document.getElementById("patientPagination");
    if (!pgEl) return;

    let btns = "";
    btns += `<button class="pg-btn" onclick="gotoPatientPage(${patientPage - 1})" ${patientPage === 1 ? "disabled style='opacity:0.3'" : ""}>‹</button>`;
    for (let i = 1; i <= totalPages; i++) {
        if (totalPages > 7 && i > 3 && i < totalPages - 1 && Math.abs(i - patientPage) > 1) {
            if (i === 4) btns += `<span style="color:#555;padding:0 4px;line-height:30px">…</span>`;
            continue;
        }
        btns += `<button class="pg-btn ${i === patientPage ? "active" : ""}" onclick="gotoPatientPage(${i})">${i}</button>`;
    }
    btns += `<button class="pg-btn" onclick="gotoPatientPage(${patientPage + 1})" ${patientPage === totalPages ? "disabled style='opacity:0.3'" : ""}>›</button>`;

    pgEl.innerHTML = `
        <div class="pg-info">Showing ${Math.min(start + 1, total)}–${Math.min(start + PAGE_SIZE, total)} of ${total} patients</div>
        <div class="pg-btns">${btns}</div>
    `;
}

function gotoPatientPage(page) {
    const total = allPatients.filter(x =>
        x.Name.toLowerCase().includes((document.getElementById("patientSearch")?.value || "").toLowerCase())
    ).length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (page < 1 || page > totalPages) return;
    patientPage = page;
    renderPatients();
}

function searchPatients() {
    patientPage = 1;
    renderPatients();
}


/* ================= LOAD DATA ================= */
async function loadAll() {
    try {
        let headers = { "Authorization": getToken() };

        let d;

        d = await (await fetch(API + "/patients", { headers })).json();
        allPatients = d;
        patientPage = 1;
        renderPatients();

        d = await (await fetch(API + "/appointments", { headers })).json();
        allAppointments = d;
        appointmentPage = 1;
        renderAppointments();

        d = await (await fetch(API + "/treatments", { headers })).json();
        allTreatments = d;
        treatmentPage = 1;
        renderTreatments();

        d = await (await fetch(API + "/billing", { headers })).json();
        allBilling = d;
        billingPage = 1;
        renderBilling();

        d = await (await fetch(API + "/doctors", { headers })).json();
        allDoctors = d;
        doctorPage = 1;
        renderDoctors();

        loadDoctorsDropdown();

    } catch (err) {
        console.error(err);
    }
    loadPaymentChart();
}



/* ================= FILTERS ================= */
async function applyFilters() {

    const name = document.getElementById("searchInput").value.toLowerCase();
    const doctor = document.getElementById("filterDoctor").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    let data = await (await fetch(API + "/treatments", {
        headers: { "Authorization": getToken() }
    })).json();

    const filtered = data.filter(x => {

        let match = true;

        if (name && !x.Patient_Name.toLowerCase().includes(name)) {
            match = false;
        }

        if (doctor && x.Doctor_Name !== doctor) {
            match = false;
        }

        if (startDate) {
            const itemDate = new Date(x.Date).toISOString().split("T")[0];
            if (itemDate < startDate) match = false;
        }

        if (endDate) {
            const itemDate = new Date(x.Date).toISOString().split("T")[0];
            if (itemDate > endDate) match = false;
        }

        return match;
    });

    renderTreatments(filtered);

    showSection("treatments");
}

function resetFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterDoctor").value = "";
    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";

    loadAll();
}


/* ================= DELETE ================= */
async function deletePatient(id) {
    await fetch(`${API}/deletePatient/${id}`, {
        method: "DELETE",
        headers: { "Authorization": getToken() }
    });
    loadAll();
}

async function deleteDoctor(id) {
    await fetch(`${API}/deleteDoctor/${id}`, {
        method: "DELETE",
        headers: { "Authorization": getToken() }
    });
    loadAll();
}

/* ================= STATS ================= */
async function loadStats() {
    const data = await (await fetch(API + "/stats", {
        headers: { "Authorization": getToken() }
    })).json();

    totalPatients.innerText = data.totalPatients || 0;
    totalDoctors.innerText = data.totalDoctors || 0;
    totalRevenue.innerText = data.totalRevenue || 0;
    pendingBills.innerText = data.pendingBills || 0;
}

/* ================= DASHBOARD ================= */
async function loadDashboard() {

    let patients = await (await fetch(API + "/patients", { headers: { "Authorization": getToken() }})).json();
    let appointments = await (await fetch(API + "/appointments", { headers: { "Authorization": getToken() }})).json();

    recentPatients.innerHTML = patients.slice(-5).reverse()
        .map(x => `<li>${x.Name} (${x.Age})</li>`).join("");

    let today = new Date().toISOString().split("T")[0];

    let todayData = appointments.filter(x => x.Date.startsWith(today));

    todayAppointments.innerHTML = todayData.length
        ? todayData.map(x => `<li>${x.Patient_Name}</li>`).join("")
        : "<li>No appointments today</li>";
}

/* ================= UTIL ================= */
function formatDate(dateString) {
    if (!dateString) return "—";

    const d = new Date(dateString);
    if (isNaN(d)) return "Invalid";

    return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function logout() {
    localStorage.clear();
    window.location = "login.html";
}

/* ================= THEME ================= */
function toggleTheme() {
    const body = document.body;
    const toggle = document.getElementById("themeToggle");

    if (toggle.checked) {
        body.classList.add("light");
        localStorage.setItem("theme", "light");
    } else {
        body.classList.remove("light");
        localStorage.setItem("theme", "dark");
    }
    loadSpecChart();
}

(function () {
    const saved = localStorage.getItem("theme");
    const toggle = document.getElementById("themeToggle");

    if (saved === "light") {
        document.body.classList.add("light");
        if (toggle) toggle.checked = true;
    }
})();
function goLogin() {
    window.location = "login.html";
}


async function addFull() {

    const data = {
        name: document.getElementById("name").value.trim(),
        age: document.getElementById("age").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        doctor: document.getElementById("doctor").value,
        date: document.getElementById("date").value,
        treatment: document.getElementById("treatment").value.trim(),
        cost: document.getElementById("cost").value.trim()
    };

    // ✅ VALIDATION
    if (!data.name || !data.age || !data.phone || !data.date) {
        alert("Please fill all required fields");
        return;
    }

    try {
        const res = await fetch(API + "/addFull", {   // 🔥 FIXED URL
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": getToken()
            },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        console.log(result);

        // ✅ CLEAR FORM
        document.getElementById("name").value = "";
        document.getElementById("age").value = "";
        document.getElementById("phone").value = "";
        document.getElementById("doctor").value = "";
        document.getElementById("date").value = "";
        document.getElementById("treatment").value = "";
        document.getElementById("cost").value = "";

        // ✅ RELOAD DATA
        loadAll();
        loadStats();

    } catch (err) {
        console.log("Add patient error:", err);
    }
}
async function addDoctor() {

    const name = document.getElementById("doc_name").value.trim();
    const specialization = document.getElementById("doc_specialization").value.trim();

    // ✅ VALIDATION
    if (!name || !specialization) {
        alert("Please fill all fields");
        return;
    }

    try {
        const res = await fetch(API + "/addDoctor", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": getToken()   // 🔥 IMPORTANT
            },
            body: JSON.stringify({ name, specialization })
        });

        const data = await res.json();
        console.log(data);

        // ❌ Backend error handling
        if (!res.ok) {
            alert(data.message || "Failed to add doctor");
            return;
        }

        // ✅ CLEAR INPUTS
        document.getElementById("doc_name").value = "";
        document.getElementById("doc_specialization").value = "";

        // ✅ REFRESH UI
        loadAll();
        loadDoctorsDropdown();

    } catch (err) {
        console.log("Add doctor error:", err);
        alert("Server error");
    }
}
async function loadDoctorsDropdown() {

    try {
        const res = await fetch(API + "/doctors", {
            headers: { "Authorization": getToken() }
        });

        const data = await res.json();

        const dropdown = document.getElementById("doctor");
        const filterDropdown = document.getElementById("filterDoctor");

        // safety check
        if (!dropdown || !filterDropdown) return;

        // reset
        dropdown.innerHTML = "<option value=''>Select Doctor</option>";
        filterDropdown.innerHTML = "<option value=''>All Doctors</option>";

        data.forEach(doc => {
            dropdown.innerHTML += `
                <option value="${doc.Doctor_ID}">
                    ${doc.Name}
                </option>
            `;

            // 👇 IMPORTANT: use NAME for filtering
            filterDropdown.innerHTML += `
                <option value="${doc.Name}">
                    ${doc.Name}
                </option>
            `;
        });

    } catch (err) {
        console.log("Dropdown error:", err);
    }
}
async function loadSpecChart() {
    const data = await (await fetch(API + "/doctors", {
        headers: { "Authorization": getToken() }
    })).json();

    // count by specialization
    const counts = {};
    data.forEach(doc => {
        const s = doc.Specialization || "Other";
        counts[s] = (counts[s] || 0) + 1;
    });

    const labels = Object.keys(counts);
    const values = Object.values(counts);

    const colors = [
        "#2563eb", "#10b981", "#f59e0b",
        "#ef4444", "#8b5cf6", "#06b6d4",
        "#f97316", "#84cc16"
    ];

    const existing = Chart.getChart("specChart");
    if (existing) existing.destroy();

    new Chart(document.getElementById("specChart"), {
        type: "doughnut",
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            cutout: "65%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: getComputedStyle(document.body)
                                .getPropertyValue("--text").trim() || "#fff",
                        padding: 14,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${ctx.raw} doctor${ctx.raw > 1 ? "s" : ""}`
                    }
                }
            }
        }
    });
}
/* ================= APPOINTMENTS ================= */
function renderAppointments() {
    const query = (document.getElementById("appointmentSearch")?.value || "").toLowerCase();
    const filtered = allAppointments.filter(x =>
        x.Patient_Name.toLowerCase().includes(query) || String(x.Appointment_ID).includes(query)
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (appointmentPage > totalPages) appointmentPage = totalPages;
    const page = filtered.slice((appointmentPage - 1) * PAGE_SIZE, appointmentPage * PAGE_SIZE);

    const tbody = page.length === 0 ? emptyState("📅", "No appointments found", 4) :
        page.map(x => {
            const d = new Date(x.Date);
            const dateStr = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
            const timeStr = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
            const isToday = new Date().toISOString().split("T")[0] === (x.Date || "").split("T")[0];
            return `<tr>
                <td><div class="patient-cell">
                    <div class="p-avatar">${getInitials(x.Patient_Name)}</div>
                    <div>
                        <div class="p-name">${x.Patient_Name}</div>
                        <div class="p-id">#A-${String(x.Appointment_ID).padStart(3,"0")}</div>
                    </div>
                </div></td>
                <td><div class="date-cell">
                    <div class="date-main">${dateStr}</div>
                    <div class="date-sub">${timeStr}</div>
                </div></td>
                <td>${isToday ? `<span class="status-badge paid">Today</span>` : `<span class="status-badge pending">Scheduled</span>`}</td>
                <td><div class="action-btns"><button class="act-btn" title="View">👁</button></div></td>
            </tr>`;
        }).join("");

    document.getElementById("t2").innerHTML =
        `<tr><th>Patient</th><th>Date &amp; Time</th><th>Status</th><th>Actions</th></tr>${tbody}`;
    buildPagination("appointmentPagination", appointmentPage, filtered.length, "gotoAppointmentPage");
}
function gotoAppointmentPage(p) {
    const q = (document.getElementById("appointmentSearch")?.value || "").toLowerCase();
    const total = allAppointments.filter(x => x.Patient_Name.toLowerCase().includes(q) || String(x.Appointment_ID).includes(q)).length;
    const max = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (p < 1 || p > max) return;
    appointmentPage = p; renderAppointments();
}
function searchAppointments() { appointmentPage = 1; renderAppointments(); }

/* ================= TREATMENTS ================= */
function renderTreatments(data = allTreatments) {

    const query = (document.getElementById("treatmentSearch")?.value || "").toLowerCase();

    const filtered = data.filter(x =>
        x.Patient_Name.toLowerCase().includes(query) ||
        (x.Doctor_Name || "").toLowerCase().includes(query) ||
        (x.Description || "").toLowerCase().includes(query)
    );

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

    if (treatmentPage > totalPages) treatmentPage = totalPages;

    const page = filtered.slice(
        (treatmentPage - 1) * PAGE_SIZE,
        treatmentPage * PAGE_SIZE
    );

    const tbody = page.length === 0
        ? emptyState("💊", "No treatments found", 5)
        : page.map(x => `
            <tr>
                <td>
                    <div class="patient-cell">
                        <div class="p-avatar">${getInitials(x.Patient_Name)}</div>
                        <div>
                            <div class="p-name">${x.Patient_Name}</div>
                            <div class="p-id">#T-${String(x.Treatment_ID).padStart(3,"0")}</div>
                        </div>
                    </div>
                </td>

                <td>
                    <div class="doctor-cell">
                        <div class="p-avatar doctor">${getInitials(x.Doctor_Name || "NA")}</div>
                        <div class="p-name">${x.Doctor_Name || "Not Assigned"}</div>
                    </div>
                </td>

                <td>
                    <span class="spec-badge">${x.Description || "—"}</span>
                </td>

                <td>
                    <div class="amount-cell">
                        ₹${Number(x.Cost || 0).toLocaleString("en-IN")}
                    </div>
                </td>

                <td>
                    <div class="action-btns">
                        <button class="act-btn" title="View">👁</button>
                    </div>
                </td>
            </tr>
        `).join("");

    document.getElementById("t3").innerHTML =
        `<tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Treatment</th>
            <th>Cost</th>
            <th>Actions</th>
        </tr>${tbody}`;

    buildPagination(
        "treatmentPagination",
        treatmentPage,
        filtered.length,
        "gotoTreatmentPage"
    );
}
function gotoTreatmentPage(p) {
    const q = (document.getElementById("treatmentSearch")?.value || "").toLowerCase();
    const total = allTreatments.filter(x =>
        x.Patient_Name.toLowerCase().includes(q) ||
        (x.Doctor_Name || "").toLowerCase().includes(q) ||
        (x.Description || "").toLowerCase().includes(q)
    ).length;
    const max = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (p < 1 || p > max) return;
    treatmentPage = p; renderTreatments();
}
function searchTreatments() { treatmentPage = 1; renderTreatments(); }

/* ================= BILLING ================= */
function renderBilling() {
    const query  = (document.getElementById("billingSearch")?.value || "").toLowerCase();
    const status = document.getElementById("billingStatusFilter")?.value || "";
    const filtered = allBilling.filter(x => {
        const matchQ = x.Patient_Name.toLowerCase().includes(query) || (x.Doctor_Name || "").toLowerCase().includes(query);
        const matchS = !status || x.Status === status;
        return matchQ && matchS;
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (billingPage > totalPages) billingPage = totalPages;
    const page = filtered.slice((billingPage - 1) * PAGE_SIZE, billingPage * PAGE_SIZE);

    const tbody = page.length === 0 ? emptyState("💳", "No billing records found", 5) :
    page.map(x => {
        const sc = (x.Status || "").toLowerCase() === "paid" ? "paid" : "pending";

        return `<tr>
            <td>
                <div class="patient-cell">
                    <div class="p-avatar">${getInitials(x.Patient_Name)}</div>
                    <div>
                        <div class="p-name">${x.Patient_Name}</div>
                        <div class="p-id">#B-${String(x.Bill_ID).padStart(3,"0")}</div>
                    </div>
                </div>
            </td>

            <td>
                <div class="doctor-cell">
                    <div class="p-avatar doctor">${getInitials(x.Doctor_Name || "NA")}</div>
                    <div class="p-name">${x.Doctor_Name || "Not Assigned"}</div>
                </div>
            </td>

            <td>
                <div class="amount-cell">
                    ₹${Number(x.Amount || 0).toLocaleString("en-IN")}
                </div>
            </td>

            <td>
                <span class="status-badge ${sc}">
                    ${x.Status}
                </span>
            </td>

            <td>
                <div class="action-btns">

                    <button class="act-btn" title="View">👁</button>

                    ${
                        x.Status !== "Paid"
                        ? `<button class="act-btn paid-btn"
                            onclick="markBillPaid(${x.Bill_ID})">
                            ✓ Paid
                           </button>`
                        : ""
                    }

                </div>
            </td>
        </tr>`;
    }).join("");

    document.getElementById("t4").innerHTML =
        `<tr><th>Patient</th><th>Doctor</th><th>Amount</th><th>Status</th><th>Actions</th></tr>${tbody}`;
    buildPagination("billingPagination", billingPage, filtered.length, "gotoBillingPage");
}
async function markBillPaid(id) {

    try {

        await fetch(`${API}/markBillPaid/${id}`, {
            method: "PUT",
            headers: {
                "Authorization": getToken(),
                "Content-Type": "application/json"
            }
        });

        loadAll();
        loadStats();

    } catch (err) {
        console.log("Payment update error:", err);
    }
    loadPaymentChart();
}
function gotoBillingPage(p) {
    const q = (document.getElementById("billingSearch")?.value || "").toLowerCase();
    const s = document.getElementById("billingStatusFilter")?.value || "";
    const total = allBilling.filter(x =>
        (x.Patient_Name.toLowerCase().includes(q) || (x.Doctor_Name||"").toLowerCase().includes(q)) && (!s || x.Status === s)
    ).length;
    const max = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (p < 1 || p > max) return;
    billingPage = p; renderBilling();
}
function searchBilling() { billingPage = 1; renderBilling(); }

/* ================= DOCTORS ================= */
function renderDoctors() {
    const query = (document.getElementById("doctorSearch")?.value || "").toLowerCase();
    const filtered = allDoctors.filter(x =>
        x.Name.toLowerCase().includes(query) || (x.Specialization || "").toLowerCase().includes(query)
    );
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (doctorPage > totalPages) doctorPage = totalPages;
    const page = filtered.slice((doctorPage - 1) * PAGE_SIZE, doctorPage * PAGE_SIZE);

    const tbody = page.length === 0 ? emptyState("👨‍⚕️", "No doctors found", 3) :
        page.map(x => `<tr>
            <td><div class="doctor-cell">
                <div class="p-avatar doctor">${getInitials(x.Name)}</div>
                <div>
                    <div class="p-name">${x.Name}</div>
                    <div class="p-id">#D-${String(x.Doctor_ID).padStart(3,"0")}</div>
                </div>
            </div></td>
            <td><span class="spec-badge">${x.Specialization || "—"}</span></td>
            <td><div class="action-btns">
                <button class="act-btn" title="View">👁</button>
                <button class="act-btn danger" onclick="deleteDoctor(${x.Doctor_ID})" title="Delete">🗑</button>
            </div></td>
        </tr>`).join("");

    document.getElementById("t5").innerHTML =
        `<tr><th>Doctor</th><th>Specialization</th><th>Actions</th></tr>${tbody}`;
    buildPagination("doctorPagination", doctorPage, filtered.length, "gotoDoctorPage");
}
function gotoDoctorPage(p) {
    const q = (document.getElementById("doctorSearch")?.value || "").toLowerCase();
    const total = allDoctors.filter(x =>
        x.Name.toLowerCase().includes(q) || (x.Specialization||"").toLowerCase().includes(q)
    ).length;
    const max = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (p < 1 || p > max) return;
    doctorPage = p; renderDoctors();
}
function searchDoctors() { doctorPage = 1; renderDoctors(); }
async function loadPaymentChart() {

    try {

        const billing = await (await fetch(API + "/billing", {
            headers: { "Authorization": getToken() }
        })).json();

        let paid = 0;
        let pending = 0;

        billing.forEach(x => {
            if ((x.Status || "").toLowerCase() === "paid") {
                paid++;
            } else {
                pending++;
            }
        });

        const existing = Chart.getChart("paymentChart");
        if (existing) existing.destroy();

        new Chart(document.getElementById("paymentChart"), {
            type: "pie",
            data: {
                labels: ["Paid", "Pending"],
                datasets: [{
                    data: [paid, pending],
                    backgroundColor: [
                        "#10b981",
                        "#ef4444"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: getComputedStyle(document.body)
                                .getPropertyValue("--text").trim() || "#fff"
                        }
                    }
                }
            }
        });

    } catch (err) {
        console.log("Payment chart error:", err);
    }
}
/* ================= INIT ================= */
loadPaymentChart();
checkAuth();
loadAll();
loadStats();
loadDashboard();
loadDoctorsDropdown();
loadSpecChart();
