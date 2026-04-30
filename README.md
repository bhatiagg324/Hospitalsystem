# Hospital Management System

A full-stack Hospital Management System built using **Node.js, Express.js, MySQL, HTML, CSS, JavaScript, and Chart.js**.

This project helps manage hospital operations such as:

- Patient Management
- Doctor Management
- Appointments
- Treatments
- Billing & Payment Tracking
- Dashboard Analytics
- Authentication & Role-Based Login

---

# Features

## Authentication System
- User Registration
- Secure Login using JWT Authentication
- Role-Based Access
- Token-based session handling

## Patient Management
- Add new patient
- View patient records
- Search patient
- Delete patient
- Pagination support

## Doctor Management
- Add doctor
- View doctor details
- Search doctors
- Delete doctor

## Appointment Management
- View appointments
- Search appointments
- Track today's appointments

## Treatment Management
- View treatment history
- Filter treatments
- Search treatments

## Billing System
- Billing records
- Payment status tracking
- Mark bills as Paid
- Payment analytics chart

## Dashboard
- Total Patients
- Total Doctors
- Revenue Statistics
- Pending Bills
- Recent Patients
- Today's Appointments
- Specialization Chart
- Payment Status Chart

---

# Technologies Used

## Frontend
- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Chart.js

## Backend
- Node.js
- Express.js

## Database
- MySQL

## Authentication
- JWT (JSON Web Token)
- bcryptjs

---

# Project Structure

```bash
Hospital-Management-System/
│
├── server.js
├── script.js
├── style.css
├── index.html
├── login.html
├── register.html
├── hospitalDB2.sql
├── package.json
└── assets/
```

---

# Database Tables

The project uses the following database tables:

1. USERS
2. PATIENT
3. DOCTOR
4. APPOINTMENT
5. TREATMENT
6. BILLING

---

# Installation Steps

## 1. Clone Repository

```bash
git clone https://github.com/your-username/hospital-management-system.git
```

## 2. Open Project Folder

```bash
cd hospital-management-system
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Setup Database

- Open MySQL
- Create database:

```sql
CREATE DATABASE hospitalDB2;
```

- Import SQL file into MySQL.

---

## 5. Configure Database Connection

Open `server.js` and update:

```js
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'your-password',
    database: 'hospitalDB2'
});
```

---

## 6. Start Server

```bash
node server.js
```

Server runs on:

```bash
http://localhost:3000
```

---

# API Routes

## Authentication

| Method | Route | Description |
|--------|-------|------------|
| POST | /register | Register user |
| POST | /login | Login user |

## Patients

| Method | Route | Description |
|--------|-------|------------|
| GET | /patients | Fetch patients |
| DELETE | /deletePatient/:id | Delete patient |

## Doctors

| Method | Route | Description |
|--------|-------|------------|
| GET | /doctors | Fetch doctors |
| POST | /addDoctor | Add doctor |
| DELETE | /deleteDoctor/:id | Delete doctor |

## Billing

| Method | Route | Description |
|--------|-------|------------|
| GET | /billing | Fetch bills |
| PUT | /markBillPaid/:id | Mark bill paid |

---

# Screenshots

Add screenshots here:

```bash
Dashboard Screenshot
Patients Table
Billing Dashboard
Doctor Section
Charts Section
```

---

# Future Improvements

- Email notifications
- PDF bill generation
- Appointment scheduling calendar
- Patient profile page
- Admin panel
- Dark/Light advanced themes

---

# Author

**Rahat Bhatia**

- B.Tech CSE (Full Stack Development)
- Chandigarh University
- Cybersecurity Enthusiast

LinkedIn: https://www.linkedin.com/in/rahat-bhatia-85a73a231

---

# License

This project is for educational and learning purposes.

---

# GitHub Topics

```bash
hospital-management-system
nodejs
expressjs
mysql
javascript
fullstack-project
hospital-dashboard
crud-application
jwt-authentication
chartjs
```
