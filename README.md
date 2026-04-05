# IoT Analytics & Control Dashboard

A comprehensive, full-stack IoT Data Dashboard that visualizes real-time device sensor telemetry (Temperature & Humidity) and provides hardware relay control. The platform features robust Role-Based Access Control (RBAC), real-time interactive charts, hardware fallback simulation modes, and secure user management.

## 🚀 Features

- **Real-Time Data Visualization:** View live telemetry and historical trends on beautiful, responsive graphs built with Recharts.
- **Role-Based Access Control (RBAC):** Tiered permission systems (`Admin`, `Operator`, `Viewer`) validating roles on both React component rendering and Express API routing.
- **Anedya Cloud Integration:** Direct server-to-server syncing with the Anedya IoT platform for fetching physical device data.
- **Offline Simulation Mode:** A completely functional dynamic data simulator (fallback mode) for graceful error handling if Anedya servers go offline.
- **End-to-End Security:** Custom JWT Authentication paired with rigorous password hashing (Bcrypt).
- **Dark Mode UI:** A gorgeous, glassmorphism-inspired dark-mode user interface designed for 24/7 technical monitoring.

---

## 🛠 Tech Stack

### Frontend
* **Core:** React 18
* **Build Tool:** Vite 5
* **Styling:** Tailwind CSS 3 
* **Routing:** React Router v6
* **Visualizations:** Recharts
* **Icons:** Lucide React

### Backend
* **Core:** Node.js & Express.js
* **Database:** MongoDB & Mongoose ORM
* **Security & Auth:** Bcrypt & JSON Web Tokens (JWT)
* **IoT Platform Engine:** Anedya Cloud REST API

---

## 💻 Getting Started

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v16.0 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or Atlas cluster)

### 1. Clone & Setup

Initially, navigate into the project workspace:
```bash
cd iot
```

### 2. Backend Setup
Navigate into the backend directory, install packages, and set up your environment variables.

```bash
cd backend
npm install
```

Create a `.env` file in the root of the `backend` folder containing the following:
```env
# Server details
PORT=5000
MONGODB_URI=mongodb://localhost:27017/iot-dashboard # or your Atlas connection string
JWT_SECRET=your_super_secret_jwt_key_here

# Anedya IoT Configuration
ANEDYA_API_KEY=your_anedya_api_key
ANEDYA_PROJECT_ID=your_anedya_project_id
ANEDYA_NODE_ID=your_anedya_node_id

# Feature Toggles
SIMULATE=true # Fallback to simulator if API hits fail
```

Run the development server:
```bash
npm run dev
```
*The API will start running on port `5000`.*

### 3. Frontend Setup
Open a new terminal window and navigate into the frontend module.

```bash
cd frontend
npm install
```
Notice: The frontend communicates with the backend via Vite proxy rules established in `vite.config.js`. You do not need to deal with absolute URL paths in the front end (requests go directly to `/api/...`).

Run the frontend:
```bash
npm run dev
```
*Vite will compile and serve the application locally (typically on port `5173`).*

---

## 🛡 Security & Authentication

1. **Initial Admin Creation:** The system is built to seed automatically. The absolute first user entry recorded in the MongoDB instance will be automatically upgraded to an `Admin` role. Every sequential registration defaults to `Viewer`.
2. **Stateless JWT:** Authentication flows store JWTs into local storage, intercepting all generic Axios requests and inserting dynamic `Authorization: Bearer <tokens>` headers automatically via custom implementations.
3. **Password Security:** Sensitive credentials like Passwords never reach DB persistence without first passing through extreme cost-factor multi-round Bcrypt salts. Outputs strictly omit hashed traces.

---

## 📊 System Architecture

For a deep dive into the inner workings of this stack, including the `Mongoose Models`, `Express Router Gates`, `Axios Interceptors`, `Context Providers`, and `Recharts` handling loops, refer to the [architecture_walkthrough.md](./architecture_walkthrough.md) file included in this repository.
