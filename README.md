# KPRIET ERP — Campus Late-Comer & Permission Management System

A role-based **Firebase** web application built to digitize college late-permission requests, mentor approvals, student attendance history, and HOD-level analytics.

---

## Overview

Traditional paper-based late-entry slips are slow to track and difficult to audit across departments. **KPRIET ERP** streamlines the workflow with dedicated dashboards for **Students**, **Mentors**, and **Heads of Department (HODs)** backed by **Firebase Authentication** and **Cloud Firestore**.

### Key Features
- **Role-Based Dashboards:**
  - **Student (`student-dashboard.html`, `student-menu.html`, `late-permission.html`):** Submit late-permission requests, review rules/instructions (`instructions.html`), and track personal submission history (`history.html`).
  - **Mentor (`mentor-dashboard.html`, `mentor-student-history.html`):** Review, approve, or reject mentee requests and inspect individual student history.
  - **HOD (`hod-dashboard.html`, `hod-analysis.html`):** Department-wide oversight and analytics (`analysis.html`, `js/analytics.js`).
- **Cloud Persistence & Auth:** Powered by **Firebase Authentication** (`js/auth.js`) and **Cloud Firestore**.
- **Firebase Hosting (`firebase.json`):** Ready for HTTPS deployment via Firebase CLI.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Authentication** | Firebase Authentication |
| **Database** | Cloud Firestore |
| **Hosting** | Firebase Hosting |

---

## Repository Structure

```text
├── index.html                      # Entrypoint
├── login.html                      # Role-based authentication
├── erp-shell.html                  # Shared ERP navigation shell
├── student-dashboard.html          # Student overview
├── student-menu.html               # Student navigation menu
├── late-permission.html            # Late-permission request form
├── history.html                    # Request history log
├── instructions.html               # Guidelines & rules
├── mentor-dashboard.html           # Mentor approval queue
├── mentor-student-history.html     # Mentee history lookup
├── hod-dashboard.html              # HOD overview
├── hod-analysis.html               # HOD department analytics
├── analysis.html                   # Analytics view
├── js/
│   ├── firebase-config.example.js  # Firebase config template (copy to firebase-config.js)
│   ├── auth.js                     # Authentication helpers
│   ├── student.js                  # Student workflow logic
│   ├── mentor.js                   # Mentor workflow logic
│   └── analytics.js                # Analytics & reporting logic
├── firebase.json                   # Firebase Hosting configuration
└── README.md
```

---

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/kpriet-erp.git
   cd kpriet-erp
   ```

2. **Configure Firebase:**
   Copy `js/firebase-config.example.js` to `js/firebase-config.js` and fill in your Firebase project credentials:
   ```bash
   cp js/firebase-config.example.js js/firebase-config.js
   ```
   *(Note: `js/firebase-config.js` is git-ignored so your project keys are not committed.)*

3. **Run Locally or Deploy:**
   - Serve locally with any static server (e.g., VS Code **Live Server** or `firebase serve`).
   - Deploy to Firebase Hosting:
     ```bash
     firebase deploy
     ```
