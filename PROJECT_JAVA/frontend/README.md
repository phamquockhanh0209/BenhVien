# 🏥 Hospital Management System – Frontend

> A complete, production-ready frontend for a Vietnamese Hospital Management System built with pure HTML, CSS, and Vanilla JavaScript.

---

## 📁 Project Structure

```
frontend/
├── index.html                  ← Login page
├── pages/
│   ├── dashboard.html          ← Main dashboard with charts & stats
│   ├── patients.html           ← Patient records (CRUD + pagination)
│   ├── doctors.html            ← Doctor list (CRUD)
│   ├── appointments.html       ← Appointment management
│   ├── medicines.html          ← Medicine inventory
│   ├── prescription.html       ← Prescription builder
│   ├── medical-record.html     ← Electronic patient record (tabbed)
│   ├── ai-chat.html            ← AI chatbox for patients
│   ├── reports.html            ← Reports with filters & export
│   ├── users.html              ← User management & roles
│   ├── billing.html            ← Billing & payment
│   └── settings.html           ← Account settings & theme toggle
├── components/
│   ├── sidebar.html            ← Shared sidebar navigation
│   ├── navbar.html             ← Top navbar (notifications, user menu)
│   ├── footer.html             ← Footer with support email
│   ├── modal.html              ← Global modal styles
│   └── table.html              ← Table & pagination styles
├── css/
│   ├── main.css                ← Design system: variables, reset, utilities
│   ├── layout.css              ← Sidebar, navbar, app shell
│   ├── dashboard.css           ← Dashboard-specific styles
│   ├── patients.css            ← Patients, doctors, appointments
│   ├── medical-record.css      ← Medical record timeline
│   ├── billing.css             ← Billing & payment
│   ├── chat.css                ← AI chat window
│   └── admin.css               ← Settings & admin pages
└── js/
    ├── api.js                  ← All API functions (mock data, swap for real fetch)
    ├── app.js                  ← Core: Modal, Toast, renderTable, pagination, etc.
    ├── dashboard.js            ← Dashboard logic + Chart.js
    ├── patients.js             ← Patient CRUD with sort, filter, pagination
    ├── appointments.js         ← Appointment management
    ├── medical-record.js       ← Medical record tabs & timeline
    ├── billing.js              ← Billing page
    ├── chat.js                 ← AI chatbox
    ├── users.js                ← User management
    └── reports.js              ← Reports page
```

---

## 🚀 Getting Started

### Option 1: Open directly
Just open `index.html` in your browser. No build step required.

### Option 2: Local dev server (recommended)
```bash
# Using Python
python -m http.server 8080

# Using Node.js live-server
npx live-server frontend/
```
Then navigate to `http://localhost:8080`

---

## 🎨 Design System

### CSS Variables (main.css)
```css
--primary:       #2563eb   /* Blue */
--success:       #16a34a   /* Green */
--warning:       #d97706   /* Amber */
--danger:        #dc2626   /* Red */
--bg:            #f0f5ff   /* Page background */
--card:          #ffffff   /* Card/panel background */
--text-primary:  #0f172a   /* Main text */
--text-secondary:#475569   /* Secondary text */
```

### Dark Mode
Toggle via:
```javascript
toggleTheme('dark');  // or 'light'
```
Also available via Settings page UI.

---

## 🔌 Connecting to a Real Backend

All API calls are in `js/api.js`. Replace mock return values with real `fetch()` calls:

```javascript
// Example: replace this mock...
async function fetchPatients() {
  return Promise.resolve([...MOCK_PATIENTS]);
}

// ...with this real API call:
async function fetchPatients() {
  const token = localStorage.getItem('auth_token');
  const res = await fetch(`${API_BASE}/patients`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('API error');
  return res.json();
}
```

### Available API functions
| Function | Description |
|---|---|
| `fetchPatients()` | Get all patients |
| `createPatient(data)` | Add new patient |
| `updatePatient(id, data)` | Update patient |
| `deletePatient(id)` | Remove patient |
| `fetchDoctors()` | Get all doctors |
| `createDoctor(data)` | Add new doctor |
| `fetchAppointments()` | Get appointments |
| `createAppointment(data)` | Book appointment |
| `fetchMedicines()` | Get medicine inventory |
| `fetchPrescriptions()` | Get prescriptions |
| `fetchBilling(patientId)` | Get billing info |
| `fetchReports()` | Get reports list |
| `fetchUsers()` | Get system users |
| `fetchMedicalRecords(patientId)` | Get medical history |
| `fetchChatSessions()` | Get chat sessions |
| `sendChatMessage(msg, history)` | Send AI chat message |
| `fetchDashboardStats()` | Get dashboard stats |

---

## 🧩 Reusable JS Utilities (app.js)

```javascript
// Load a shared HTML component into a slot
await loadComponent('#sidebar-slot', '../components/sidebar.html');

// Open/close modals
Modal.open('modal-patient');
Modal.close('modal-patient');

// Show toast notifications
Toast.success('Đã lưu thành công!');
Toast.error('Có lỗi xảy ra');
Toast.warning('Kho thuốc sắp hết');

// Render a table from data
renderTable('tbody-id', dataArray, [
  { key: 'name' },
  { key: 'status', render: r => `<span class="badge">${r.status}</span>` },
]);

// Show loading skeleton
showTableSkeleton('tbody-id', rows=4, cols=5);

// Render pagination
renderPagination('container-id', total, page, perPage, onChange);

// Filter table data
const filtered = filterTable(searchValue, data, ['name', 'phone']);

// Validate form fields
const valid = validateForm({ 'field-id': 'Error message' });

// Format currency
formatCurrency(150000); // → "150.000 VNĐ"

// Avatar with initials fallback
avatarHtml('Nguyễn Văn A'); // → <div class="avatar">NV</div>
```

---

## 📄 Pages Summary

| Page | Features |
|---|---|
| Login | Split layout, show/hide password, enter to submit |
| Dashboard | 4 stat cards, Chart.js bar chart, upcoming appointments, recent activity with pagination |
| Patients | Search, gender filter, sort by column, CRUD with modal, delete confirm, pagination, link to medical record |
| Doctors | Search, CRUD with modal, delete confirm |
| Appointments | Search, CRUD, status badges (Done/Pending/Cancelled) |
| Medicines | Search, CRUD, price formatting |
| Prescription | Patient/doctor selectors, add medicines to prescription, save |
| Medical Record | Patient info card, tabbed (History/Diagnosis/Prescription), record timeline |
| AI Chat | Live chat window, send message, AI simulated reply with typing indicator, session history table |
| Reports | Stats cards, search, filter (monthly/quarterly/yearly), export PDF button |
| Users | Search, role filter dropdown, CRUD |
| Billing | Patient selector, treatment list, payment modal |
| Settings | Account info, change password, light/dark theme switcher |

---

## 📱 Responsive Design

- Sidebar collapses to icons only on desktop (click hamburger in navbar)
- Sidebar slides in as overlay on mobile
- Grid layouts adapt with `auto-fit` minmax
- Tables scroll horizontally on small screens

---

*Built for: Quản Lý Bệnh Viện Hiện Đại (Modern Hospital Management)*  
*Support: support@hms.com*
