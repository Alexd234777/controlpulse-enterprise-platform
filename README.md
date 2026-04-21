# ControlPulse

ControlPulse is an enterprise-style controls and remediation dashboard built to simulate internal business technology workflows such as dataset ingestion, validation, exception handling, issue tracking, and audit logging.

It was designed as a portfolio project aligned with business technology, data quality, technology assurance, and operations-focused analyst work.

## Features

- Upload CSV datasets through the dashboard
- Parse and validate transaction-style records
- Flag records with control failures such as:
  - missing reference IDs
  - missing status values
  - negative amounts
- Generate remediation issues from flagged records
- Prevent duplicate issues for the same flagged record
- Update issue status through the UI:
  - OPEN
  - IN_PROGRESS
  - RESOLVED
- Track issue status history with audit logs
- View KPI cards and charts for:
  - flagged vs clean records
  - issue status breakdown
  - record status distribution
- Run the full stack with Docker Compose

## Tech Stack

### Frontend
- React
- Vite
- Axios
- Recharts
- CSS

### Backend
- Java 21
- Spring Boot
- Spring Data JPA
- REST APIs
- Maven

### Database
- PostgreSQL 18

### DevOps
- Docker
- Docker Compose

## Architecture

```text
React Dashboard
     |
     v
Spring Boot REST API
     |
     v
PostgreSQL
```

## Core Flow

1. User uploads a CSV dataset
2. Backend parses records and applies validation rules
3. Invalid records are flagged
4. Issues are generated from flagged records
5. Issues move through a remediation lifecycle
6. Audit logs store issue status history

## Validation Rules

The current MVP flags records when:

- `referenceId` is missing
- `status` is missing
- `amount` is negative

## Sample CSV

```csv
referenceId,amount,status
INV-1001,250.50,APPROVED
INV-1002,-15.00,PENDING
,300.00,APPROVED
INV-1004,120.00,
```

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Issues Table
![Issues](screenshots/issues.png)

### Audit Log
![Audit Log](screenshots/audit-log.png)

## Project Structure

```text
controlpulse-enterprise-platform/
├── backend/
│   ├── src/
│   ├── Dockerfile
│   ├── pom.xml
│   └── ...
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── package.json
│   └── ...
├── analytics/
├── docs/
├── screenshots/
│   ├── dashboard.png
│   ├── issues.png
│   └── audit-log.png
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Datasets
- `GET /api/datasets`
- `POST /api/datasets`
- `POST /api/datasets/upload`
- `GET /api/datasets/{datasetId}/records`
- `GET /api/datasets/{datasetId}/summary`
- `POST /api/datasets/{datasetId}/generate-issues`

### Issues
- `GET /api/issues`
- `POST /api/issues`
- `PATCH /api/issues/{issueId}/status?status=OPEN`
- `PATCH /api/issues/{issueId}/status?status=IN_PROGRESS`
- `PATCH /api/issues/{issueId}/status?status=RESOLVED`

### Audit Logs
- `GET /api/audit-logs/issue/{issueId}`

## Local Development Setup

### Requirements
- Java 21
- Node.js
- PostgreSQL
- Maven wrapper included in project

### Backend

From the `backend` folder:

```bash
./mvnw spring-boot:run
```

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

### Frontend

From the `frontend` folder:

```bash
npm install
npm run dev
```

Windows PowerShell:

```powershell
npm.cmd install
npm.cmd run dev
```

### Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE controlpulse_db;
```

Set your backend configuration in `application.properties`.

## Docker Setup

From the project root:

```bash
docker compose up --build
```

### App URLs
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8081`

To stop containers:

```bash
docker compose down
```

To stop and remove the database volume:

```bash
docker compose down -v
```

## Key Backend Entities

- `Dataset`
- `DataRecord`
- `Issue`
- `AuditLog`

## Current Business Logic

- Datasets are uploaded and stored
- CSV rows are parsed into records
- Failed controls are marked with `flagged = true`
- Issues are generated only once per flagged record
- Status updates create audit log entries

## Future Improvements

- Apache Commons CSV for more robust CSV parsing
- Global exception handler for cleaner API responses
- Authentication and role-based access
- Export reports to CSV or PDF
- Advanced filters and sorting
- More validation rules
- Cloud deployment
- Unit and integration tests
- CI/CD pipeline

## Resume-Ready Project Summary

Built ControlPulse, an enterprise-style controls dashboard using Java Spring Boot, React, PostgreSQL, and REST APIs to upload datasets, validate records, generate remediation issues, prevent duplicates, track issue lifecycle updates, and log audit history through an interactive dashboard with KPI cards and charts.

## Resume Bullets

- Built **ControlPulse**, an enterprise-style controls dashboard using **Java Spring Boot, React, PostgreSQL, and REST APIs** for CSV ingestion, validation, and remediation tracking.
- Developed **record-level control checks** that flagged data quality failures such as missing fields and negative amounts.
- Implemented **issue generation with duplicate prevention**, status lifecycle management, and **audit logging** for remediation tracking.
- Created a **React dashboard with filters, KPI cards, and charts** to visualize record quality, issue status, and operational trends.
- Containerized the full stack using **Docker Compose** for reproducible local deployment.

## Why I Built This

I built ControlPulse to simulate the type of internal business technology and data quality workflows commonly seen in enterprise environments, especially in roles involving operational systems, controls, analytics, and issue remediation.