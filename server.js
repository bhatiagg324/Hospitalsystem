const express = require('express');
const mysql = require('mysql2');

const app = express();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SECRET = "mysecretkey";

app.use(express.json());
app.use(express.static(__dirname));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Rahat5567',
    database: 'hospitalDB2'
});

db.connect(err => {
    if (err) {
        console.log("❌ DB ERROR:", err);
    } else {
        console.log("✅ DB Connected");
    }
});
function auth(req, res, next) {

    const token = req.headers['authorization'];

    if (!token) {
        return res.status(401).json({ message: "❌ No token" });
    }

    try {
        const decoded = require('jsonwebtoken').verify(token, "mysecretkey");
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ message: "❌ Invalid token" });
    }
}
function authorize(role) {
    return (req, res, next) => {

        if (req.user.role !== role) {
            return res.status(403).json({ message: "❌ Access Denied" });
        }

        next();
    };
}

// ---------------- SAFE QUERY ----------------
function handleQuery(query, res) {
    db.query(query, (err, result) => {
        if (err) {
            console.log("DB ERROR:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
}

// ---------------- ADD DOCTOR (FIXED) ----------------
app.post('/addDoctor', (req, res) => {

    console.log("📩 Doctor Data:", req.body); // DEBUG

    const { name, specialization } = req.body;

    if (!name || !specialization) {
        return res.status(400).json({ message: "❌ Fill all fields" });
    }

    db.query(
        "INSERT INTO DOCTOR (Name, Specialization) VALUES (?, ?)",
        [name, specialization],
        (err) => {
            if (err) {
                console.log("❌ Doctor Insert Error:", err);
                return res.status(500).json({ message: "❌ DB Error" });
            }
            res.json({ message: "✅ Doctor Added Successfully" });
        }
    );
});
app.put("/markBillPaid/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "UPDATE Billing SET Status='Paid' WHERE Bill_ID=?",
        [id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ message: "DB Error" });
            }

            res.json({ message: "Bill marked as Paid" });
        }
    );
});
app.post('/register', async (req, res) => {

    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
        return res.json({ message: "❌ All fields required" });
    }

    const hashed = await require('bcryptjs').hash(password, 10);

    db.query(
        "INSERT INTO USERS (Name, Email, Password, Role) VALUES (?, ?, ?, ?)",
        [name, email, hashed, role],
        (err) => {
            if (err) {
                console.log(err);
                return res.json({ message: "❌ User exists" });
            }

            res.json({ message: "✅ Registered Successfully" });
        }
    );
});
app.post('/login', (req, res) => {

    const { email, password } = req.body;

    db.query(
        "SELECT * FROM USERS WHERE Email = ?",
        [email],
        async (err, result) => {

            if (result.length === 0) {
                return res.json({ message: "❌ User not found" });
            }

            const user = result[0];

            const isMatch = await require('bcryptjs').compare(password, user.Password);

            if (!isMatch) {
                return res.json({ message: "❌ Wrong password" });
            }

            const token = require('jsonwebtoken').sign(
                { id: user.User_ID, role: user.Role },
                "mysecretkey",
                { expiresIn: "1h" }
            );

            res.json({
                message: "✅ Login success",
                token,
                role: user.Role
            });
        }
    );
});


// ---------------- GET ROUTES ----------------
// DELETE DOCTOR
app.delete('/deleteDoctor/:id', (req, res) => {

    const id = req.params.id;

    db.query(
        "DELETE FROM DOCTOR WHERE Doctor_ID = ?",
        [id],
        (err) => {
            if (err) {
                console.log("❌ Delete Doctor Error:", err);
                return res.status(500).json({ message: "❌ Cannot delete doctor (in use)" });
            }
            res.json({ message: "✅ Doctor Deleted" });
        }
    );
});
app.get('/patients', (req, res) => {
    handleQuery("SELECT * FROM PATIENT", res);
});

app.get('/doctors', (req, res) => {
    handleQuery("SELECT Doctor_ID, Name, Specialization FROM DOCTOR", res);
});
app.get('/stats', (req, res) => {

    db.query(`
        SELECT 
            (SELECT COUNT(*) FROM PATIENT) AS totalPatients,
            (SELECT COUNT(*) FROM DOCTOR) AS totalDoctors,
            (SELECT SUM(Amount) FROM BILLING) AS totalRevenue,
            (SELECT COUNT(*) FROM BILLING WHERE Status = 'Pending') AS pendingBills
    `, (err, result) => {

        if (err) {
            console.log(err);
            return res.json({ message: "Error fetching stats" });
        }

        res.json(result[0]);
    });
});

app.get('/appointments', (req, res) => {
    handleQuery(`
        SELECT 
            A.Appointment_ID,
            P.Name AS Patient_Name,
            A.Date
        FROM APPOINTMENT A
        JOIN PATIENT P ON A.Patient_ID = P.Patient_ID
    `, res);
});

app.get('/treatments', (req, res) => {
    handleQuery(`
        SELECT 
            T.Treatment_ID,
            P.Name AS Patient_Name,
            D.Name AS Doctor_Name,
            T.Description,
            T.Cost
        FROM TREATMENT T
        JOIN APPOINTMENT A ON T.Appointment_ID = A.Appointment_ID
        JOIN PATIENT P ON A.Patient_ID = P.Patient_ID
        JOIN DOCTOR D ON A.Doctor_ID = D.Doctor_ID
    `, res);
});

app.get('/billing', (req, res) => {
    handleQuery(`
        SELECT 
            B.Bill_ID,
            P.Name AS Patient_Name,
            D.Name AS Doctor_Name,
            B.Amount,
            B.Status
        FROM BILLING B
        JOIN PATIENT P ON B.Patient_ID = P.Patient_ID
        JOIN APPOINTMENT A ON A.Patient_ID = P.Patient_ID
        JOIN DOCTOR D ON A.Doctor_ID = D.Doctor_ID
    `, res);
});

// ---------------- ADD FULL DATA ----------------
app.post('/addFull', (req, res) => {

    const { name, age, phone, doctor, date, treatment, cost } = req.body;

    db.beginTransaction(err => {

        if (err) return res.status(500).json(err);

        db.query(
            "INSERT INTO PATIENT (Name, Age, Phone) VALUES (?, ?, ?)",
            [name, age, phone],
            (err, result) => {

                if (err) return db.rollback(() => res.status(500).json(err));

                const patientId = result.insertId;

                db.query(
                    "INSERT INTO APPOINTMENT (Patient_ID, Doctor_ID, Date) VALUES (?, ?, ?)",
                    [patientId, doctor, date],
                    (err, result2) => {

                        if (err) return db.rollback(() => res.status(500).json(err));

                        const appointmentId = result2.insertId;

                        db.query(
                            "INSERT INTO TREATMENT (Appointment_ID, Description, Cost) VALUES (?, ?, ?)",
                            [appointmentId, treatment, cost],
                            (err) => {

                                if (err) return db.rollback(() => res.status(500).json(err));

                                db.query(
                                    "INSERT INTO BILLING (Patient_ID, Amount, Status) VALUES (?, ?, 'Pending')",
                                    [patientId, cost],
                                    (err) => {

                                        if (err) return db.rollback(() => res.status(500).json(err));

                                        db.commit(err => {
                                            if (err) return db.rollback(() => res.status(500).json(err));
                                            res.json({ message: "✅ Data Added" });
                                        });
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    });
});

// ---------------- DELETE PATIENT ----------------
app.delete('/deletePatient/:id', (req, res) => {

    const id = req.params.id;

    db.beginTransaction(err => {

        if (err) return res.status(500).send(err);

        db.query(`
            DELETE T FROM TREATMENT T
            JOIN APPOINTMENT A ON T.Appointment_ID = A.Appointment_ID
            WHERE A.Patient_ID = ?
        `, [id], (err) => {

            if (err) return db.rollback(() => res.send(err));

            db.query("DELETE FROM APPOINTMENT WHERE Patient_ID = ?", [id], (err) => {

                if (err) return db.rollback(() => res.send(err));

                db.query("DELETE FROM BILLING WHERE Patient_ID = ?", [id], (err) => {

                    if (err) return db.rollback(() => res.send(err));

                    db.query("DELETE FROM PATIENT WHERE Patient_ID = ?", [id], (err) => {

                        if (err) return db.rollback(() => res.send(err));

                        db.commit(() => {
                            res.send("✅ Patient Deleted");
                        });
                    });
                });
            });
        });
    });
});

app.listen(3000, () => console.log("🚀 http://localhost:3000"));