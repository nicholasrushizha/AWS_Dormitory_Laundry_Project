# Laundry Management System

A full-stack laundry management web application built with HTML, CSS, JavaScript, Node.js, Express, and PostgreSQL.

The application provides a centralized system for monitoring laundry machines, managing machine usage, tracking unpaid fees, and administering laundry operations.

## Project Overview

The Laundry Management System was developed to replace manual laundry tracking with a centralized web application backed by a relational database.

Users can view machine availability and outstanding payment records. Administrators can manage machine operations, record usage, update payments, and manage outstanding debts.

The frontend communicates with a Node.js backend through REST API endpoints. PostgreSQL stores the application's data persistently.

## Screenshots

### Student View
![Student View](screenshots/student-view.png)

### Administrator Dashboard
![Administrator Dashboard](screenshots/admin-dashboard.png)

### Machine Management
![Machine Management](screenshots/machine-management.png)

### Debt Management
![Debt Management](screenshots/debt-management.png)

### Admin Login
![Admin Login](screenshots/admin-login.png)

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Tailwind CSS utility classes

### Backend
- Node.js
- Express.js
- REST API
- Express Session
- PostgreSQL session storage
- dotenv

### Database
- PostgreSQL
- node-postgres (`pg`)

### Development Tools
- Visual Studio Code
- npm
- Nodemon
- Git

## Application Architecture

The application follows a client-server architecture.

```text
User's Browser
      |
      | HTTP Requests
      v
Frontend
HTML / CSS / JavaScript
      |
      | REST API
      v
Backend
Node.js / Express
      |
      | SQL Queries
      v
PostgreSQL Database
      |
      +-- Machines
      +-- Debts
      +-- Admin Sessions
```

The frontend handles the user interface and interactions. The backend processes requests, communicates with PostgreSQL, and manages administrator sessions.

## Main Features

### Machine Management
- View laundry machine availability.
- Monitor machine status.
- Record machine usage.
- Track machine owners and usage fees.
- Manage machine duration and additional time.
- Update machine payment status.

### Debt Management
- Record unpaid laundry fees.
- Associate debt records with student names.
- Track machine usage and outstanding amounts.
- Group unpaid records by student.
- Search outstanding debts by student name.
- Mark debts as paid.

### Administrator Functions
- Administrator login.
- Session-based authentication.
- Persistent administrator sessions across browser refreshes.
- Manage machine operations.
- Create and resolve debt records.
- Administrator logout.

### Data Persistence
- PostgreSQL is the primary data store.
- Application changes are saved through backend API requests.
- Data remains available after refreshing the browser.

## Database Structure

The application uses PostgreSQL with the following main tables:

### machines

Stores laundry machine information and operational status.

| Column | Description |
|---|---|
| id | Primary key |
| name | Machine name |
| type | Machine category |
| number | Machine number |
| status | Current machine status |
| owner_name | Current occupant name |
| payment_status | Payment status |
| fee | Usage fee |
| started_at | Usage start timestamp |
| end_time | Usage end timestamp |
| duration_mins | Usage duration |

### debts

Stores unpaid laundry usage records.

| Column | Description |
|---|---|
| id | Primary key |
| student_name | Student name |
| amount | Outstanding amount |
| status | Payment status |
| machine_name | Associated machine |
| used_at | Usage timestamp |
| created_at | Record creation timestamp |

### user_sessions

Stores administrator session information using PostgreSQL-backed session storage.

### Database Setup Files

The project includes two SQL files to make database initialization easier:

**1. schema.sql**

Located in `backend/database/schema.sql`.

Creates the database tables and their columns:

- `machines` — stores washing machines and dryers.
- `debts` — stores unpaid student debts.

**2. seed.sql**

Located in `backend/database/seed.sql`.

Inserts the initial seven machines into the database.

### Database Initialization Order

When setting up the project with a fresh PostgreSQL database:

1. Create an empty database named `laundry_db`.
2. Open the database in pgAdmin.
3. Open the Query Tool and execute `schema.sql`.
4. Execute `seed.sql` to insert the initial machine records.

Run `seed.sql` only once for each fresh database to avoid duplicate machine records.

## REST API Documentation

The backend exposes REST API endpoints through Express.js. The frontend communicates with these endpoints using HTTP requests.

### Machine Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/machines` | Retrieves all machines and their current information | Public |
| PATCH | `/api/machines/:id` | Updates machine information and operational status | Administrator |

### Debt Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/debts` | Retrieves all unpaid debt records | Public |
| POST | `/api/debts` | Creates a new unpaid debt record | Administrator |
| PATCH | `/api/debts/:id` | Updates a debt record's status to paid | Administrator |

### Administrator Endpoints

Administrator authentication uses server-side sessions stored in PostgreSQL.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/admin/login` | Authenticates an administrator |
| GET | `/api/admin/status` | Checks the current administrator session |
| POST | `/api/admin/logout` | Destroys the current administrator session |

### API Request Examples

#### 1. Retrieve Machines

```http
GET /api/machines
```

Returns a JSON array containing machine information, including status, owner, payment status, fee, and usage duration.

#### 2. Update a Machine

```http
PATCH /api/machines/1
Content-Type: application/json
```

Example request body:

```json
{
  "status": "occupied",
  "ownerName": "Example Student",
  "paymentStatus": "paid",
  "fee": 20,
  "durationMins": 45
}
```

Only the supplied fields are updated.

#### 3. Retrieve Unpaid Debts

```http
GET /api/debts
```

Returns unpaid debt records in JSON format.

#### 4. Create a Debt

```http
POST /api/debts
Content-Type: application/json
```

Example request body:

```json
{
  "ownerName": "Example Student",
  "machineName": "Washing Machine 1",
  "fee": 20,
  "usedAt": 1760000000000,
  "createdAt": 1760000000000
}
```

Administrator authentication is required.

#### 5. Mark a Debt as Paid

```http
PATCH /api/debts/1
```

Administrator authentication is required.

#### 6. Administrator Login

```http
POST /api/admin/login
Content-Type: application/json
```

Example request body:

```json
{
  "password": "your_admin_password"
}
```

A successful login creates a server-side session.

#### 7. Check Administrator Session

```http
GET /api/admin/status
```

Example response:

```json
{
  "isAdmin": true
}
```

#### 8. Administrator Logout

```http
POST /api/admin/logout
```

Destroys the current administrator session.

### API Response Handling

The API uses standard HTTP status codes, including:

- `200 OK` — Request completed successfully.
- `201 Created` — A new debt record was created.
- `401 Unauthorized` — Administrator authentication required.
- `404 Not Found` — Requested debt record does not exist.
- `500 Internal Server Error` — Server-side operation failed.

The API exchanges data using JSON.

## Project Structure

```text
Dormitory-Laundry-Webapp-Project/
│
├── backend/
│   ├── database/
│   │   └── connection.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── css/
│   └── js/
│       └── app.js
│
├── .gitignore
├── index.html
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following software:

- [Node.js](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Dormitory-Laundry-Webapp-Project
```

### 2. Install Backend Dependencies

Open a terminal inside the backend directory:

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

Use `.env.example` as a template.

Configure your own PostgreSQL connection details and administrator credentials.

Never upload real credentials or secrets to GitHub.

### 4. Create the PostgreSQL Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE laundry_db;
```

#### 1. Initialize the Database Tables

The database schema is located at:

```text
backend/database/schema.sql
```

Execute this SQL file against the newly created `laundry_db` database.

This creates the required application tables:
- `machines`
- `debts`

#### 2. Insert Initial Machine Data

The initial machine records are stored in:

```text
backend/database/seed.sql
```

Execute this file against `laundry_db` to insert the seven initial machines:
- Four washing machines
- Three dryers

**Important:** Run `seed.sql` only once on a fresh database to avoid duplicate machine records.

#### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

Use `.env.example` as a template.

Configure your own PostgreSQL connection details and administrator credentials.

Never upload real credentials or secrets to GitHub.

#### 4. Start the Application

Open a terminal inside the backend directory:

For development:

```bash
npm run dev
```

For normal execution:

```bash
npm start
```

The application will be available at:

http://localhost:3000



## Environment Variables

The backend uses the following configuration:

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| DB_HOST | PostgreSQL host |
| DB_PORT | PostgreSQL port |
| DB_NAME | Database name |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| ADMIN_PASSWORD | Administrator login password |
| SESSION_SECRET | Session signing secret |

Actual credentials belong in the private `.env` file, not in the repository.

## Development

The backend uses Nodemon during development.

Run:

```bash
npm run dev
```

Nodemon automatically restarts the Node.js server when backend files change.

The frontend is served by the Express application.

## Project Goals

This project demonstrates practical full-stack development, including:

- Designing and developing a web application.
- Building a REST API with Node.js and Express.
- Integrating a relational PostgreSQL database.
- Implementing database operations using SQL.
- Connecting frontend JavaScript to backend endpoints.
- Managing administrator sessions.
- Implementing persistent application data.
- Organizing a project for development and deployment.

## Current Deployment Status

The application currently runs locally on a Windows development environment.

Cloud deployment and production configuration are planned as a separate stage of the project.

## Project Roadmap

- [x] Frontend interface
- [x] Node.js and Express backend
- [x] PostgreSQL database integration
- [x] Machine management
- [x] Debt management
- [x] Administrator authentication
- [x] Persistent database sessions
- [x] API documentation
- [x] Project screenshots
- [ ] Production security review
- [ ] AWS deployment

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

This project is developed as a personal full-stack development portfolio project.