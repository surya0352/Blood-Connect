# 🩸 BloodConnect

**A Location-Based Emergency Blood Donor Finder**

BloodConnect is a web application that makes finding and coordinating potential blood donors faster, more organized and easier to track. A requester publishes a blood requirement, the system finds suitable registered donors, donors are notified in real time, and every response is collected in one place.

> **Academic project:** ABES Engineering College, Ghaziabad, Department of Computer Science & Engineering (Session 2026–27).

---

## Table of Contents

- [The Problem](#the-problem)
- [How It Works](#how-it-works)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Matching Logic](#matching-logic)
- [Privacy and Security](#privacy-and-security)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Timeline](#project-timeline)
- [Scope and Limitations](#scope-and-limitations)
- [Future Scope](#future-scope)
- [Disclaimer](#disclaimer)

---

## The Problem

When a patient needs blood urgently, families usually contact friends, relatives, hospitals and blood banks one by one, and then wait. Information is scattered across phone calls, social media posts and messaging groups. It quickly becomes outdated, and families rarely know:

- whether a donor is currently available,
- how far the donor is from the hospital, or
- whether the request has already been fulfilled.

Repeated messages cause confusion, duplicate requests and delays. BloodConnect gives every request a clear lifecycle and gives everyone involved a clear view of its status.

## How It Works

1. **Registration:** Donors register their name, blood group, contact preferences, area and availability. Requesters create an account to post requests.
2. **Request creation:** A requester submits the blood group, hospital, location, number of units, urgency level and preferred contact method.
3. **Matching:** The backend filters donors by blood group, then availability, then (where consented) approximate distance from the hospital, sorted nearest to farthest.
4. **Notification:** Matching donors receive an in-app notification in real time via Socket.IO.
5. **Donor response:** Donors respond as *interested*, *unavailable* or *declined*. Contact details are shared only with the donor's consent.
6. **Request tracking:** The requester views all responses and updates the status: `pending` → `in progress` → `fulfilled` / `closed`.
7. **Moderation:** Admins monitor users and requests, review reports, and remove fake, duplicate or abusive entries.

## Features

- Role-based registration and secure login for **donors**, **requesters** and **administrators**
- Donor profile management with an availability toggle and profile deactivation
- Emergency request form (blood group, hospital, location, units, urgency, contact preference)
- Preliminary donor matching by blood group, availability and approximate distance
- Real-time in-app notifications and a donor response system
- Requester dashboard to monitor responses and update request status
- Admin dashboard for accounts, reports, request activity and platform statistics (total donors, pending requests, fulfilled requests)
- Map display of approximate locations using Leaflet and OpenStreetMap
- Responsive layout for desktop and mobile

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS, HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| Real-time | Socket.IO |
| Maps | Leaflet, OpenStreetMap |
| Tools | Git, GitHub, Postman, Visual Studio Code |
| Deployment | Vercel (frontend), Render (backend) |

The app follows a client-server architecture with an incremental, module-by-module development approach.

## Matching Logic

The initial algorithm applies a sequence of filters:

1. Select donor profiles with the **same blood-group label** as the request.
2. Keep only donors who have marked themselves **available**.
3. If approximate location is available and consented to, **estimate the distance** between the donor's area and the hospital.
4. **Sort by distance** and present results as *potential donors*.

> ⚠️ This is a discovery filter, **not** clinical cross-matching. The system does not determine medical compatibility or guarantee donor eligibility.

## Privacy and Security

BloodConnect handles names, phone numbers, email addresses, blood groups and approximate locations. To protect this data:

- Passwords are stored only as **bcrypt hashes**
- Incoming data is **validated**
- APIs are protected with **JWT authentication** and **role-based authorization**
- Phone numbers and exact home locations are **never shown publicly**
- Contact details are shared **only with donor consent**
- Donors can change availability or **deactivate their profile** at any time
- Users can **report misuse**; admins can review reports and restrict abusive accounts

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended) and npm
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)
- Git

### Installation

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd bloodconnect

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Run Locally

```bash
# Start the backend (from /backend)
npm run dev

# Start the frontend (from /frontend)
npm run dev
```

> Adjust folder names and scripts above to match your actual repository structure.

## Environment Variables

Create a `.env` file in the backend folder. Example (adjust names to match your code):

```env
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<a-long-random-secret>
CLIENT_URL=http://localhost:5173
```

Never commit `.env` files or real secrets to GitHub.

## Testing

Planned test coverage includes:

- Registration, login and profile updates
- Request creation and request status changes
- Matching results, including empty results
- Notifications and donor responses
- Invalid inputs, unauthorized access and duplicate requests
- Mobile responsiveness

Backend APIs are tested with **Postman**.

**Success criteria**

- A new donor can register, log in and update their profile
- A requester can create a request and view its status
- The matching module returns profiles that satisfy the configured filters
- Matching donors receive notifications and can respond
- Requesters can view responses and update or close the request
- Unauthorized users cannot access protected or admin functions
- The app stays usable on common desktop and mobile screen sizes

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB (hosted)

Configure environment variables on each platform and test the deployed build before submission.

## Project Timeline

An indicative eight-week plan (some activities overlap):

| Weeks | Focus |
|---|---|
| 1–2 | Requirement analysis, architecture, UI design, schema and API planning |
| 2–4 | Frontend setup, authentication, backend APIs |
| 3–6 | Donor profiles, request module, database integration |
| 5–7 | Matching and location filters, notifications and responses, admin dashboard |
| 6–8 | Integration and functional testing, bug fixing, responsive testing |
| 7–8 | Deployment, documentation, final presentation and demo |

## Scope and Limitations

- **Initial scope:** donor and requester registration, login, profile management, availability, request creation, blood-group filtering, approximate location matching, donor responses, notifications, request tracking and basic admin moderation.
- **Geographic scope:** the prototype is first tested in **Ghaziabad and nearby areas**, designed so more cities can be added.
- **Not included:** BloodConnect does **not** collect, test, store or distribute blood, and does **not** decide medical compatibility or donor eligibility. Those remain the responsibility of qualified healthcare professionals and licensed blood banks.

## Future Scope

- Mobile application
- Multilingual interface
- Integration with verified blood-bank inventory (where authorized access is available)
- SMS or WhatsApp notifications
- Donation-camp information
- Stronger identity verification
- Analytics

## Disclaimer

BloodConnect is an **academic prototype** for donor discovery and coordination. It is not a blood bank, medical diagnostic system or transfusion service. Medical eligibility and compatibility decisions must be made by qualified healthcare professionals.