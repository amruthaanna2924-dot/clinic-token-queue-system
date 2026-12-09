
# ClinicFlow – Clinic Token Queue System

A full-stack clinic token queue management application designed to streamline patient registration, token issuance, doctor consultations, and real-time queue visibility.

The system supports independent daily queues for multiple doctors, concurrency-safe token generation, role-based access control, public queue displays, and daily consultation statistics.

## 1. Features

### Receptionist
- Register and view patients.
- Select a doctor and issue consultation tokens.
- Generate sequential token numbers independently for each doctor.
- Automatically start a new token sequence each day.
- View doctor-specific patient queues.
- View daily and historical consultation summaries.

### Doctor
- View the assigned patient queue.
- Call the next eligible waiting patient.
- Complete an active consultation.
- Skip waiting or active patients.
- Prevent multiple simultaneous active consultations.
- View personal daily consultation statistics.

### Public Queue Display
- Accessible without authentication.
- Select a doctor.
- Display the currently serving token.
- Display up to five upcoming waiting tokens.
- Automatically refresh every five seconds.
- Protect patient privacy by displaying token numbers instead of patient details.

### Daily Summary
- Total tokens issued.
- Patients seen.
- Skipped patients.
- Waiting patients.
- Patients in consultation.
- Average waiting time.
- Historical date selection.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| UI | Bootstrap 5, Bootstrap Icons |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Java 21, Spring Boot 3.5.8 |
| Security | Spring Security, JWT, BCrypt |
| Persistence | Spring Data JPA, Hibernate, JdbcTemplate |
| Database | PostgreSQL 16 |
| Database Migration | Flyway |
| Build Tool | Maven |
| Testing | JUnit 5, Mockito, Spring Boot Test |
| Infrastructure | Docker, Docker Compose |
| Version Control | Git |

## 3. Project Structure

```text
clinic-token-queue-system/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/clinic/queue/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── enums/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   │       ├── db/migration/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   └── package.json
├── scripts/
│   └── seed-data.sql
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 4. Application Architecture

The application follows a layered architecture with separation of responsibilities.

```mermaid
flowchart TD
    A[React Frontend] -->|REST API / JSON / JWT| B[Spring Security]
    B --> C[REST Controllers]
    C --> D[Service Layer]
    D --> E[Repository Layer]
    E --> F[(PostgreSQL)]
    G[Flyway Migrations] --> F
```

- Controllers handle HTTP requests and responses.
- Services implement business rules and transaction management.
- Repositories handle database operations.
- DTOs separate API contracts from persistence entities.
- Spring Security handles authentication and authorization.
- Global exception handling provides consistent API error responses.
- Flyway manages database schema versioning.

## 5. Database Design

The database consists of four application tables.

| Table | Purpose |
|---|---|
| users | Receptionist and doctor accounts |
| patients | Registered patient information |
| daily_token_counter | Daily token sequence for each doctor |
| tokens | Patient consultation tokens and status information |

### Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ TOKENS : manages
    PATIENTS ||--o{ TOKENS : receives
    USERS ||--o{ DAILY_TOKEN_COUNTER : maintains

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar role
        timestamp created_at
    }

    PATIENTS {
        bigint id PK
        varchar name
        varchar phone
        timestamp created_at
    }

    DAILY_TOKEN_COUNTER {
        bigint id PK
        bigint doctor_id FK
        date queue_date
        integer last_token_number
    }

    TOKENS {
        bigint id PK
        bigint patient_id FK
        bigint doctor_id FK
        integer token_number
        date queue_date
        varchar status
        timestamp issued_at
        timestamp called_at
        timestamp completed_at
    }
```

### Database Constraints and Indexes

- Primary keys for all application tables.
- Foreign keys for patient and doctor relationships.
- Unique email addresses for user accounts.
- Unique combination of doctor ID and queue date in the daily counter.
- Unique combination of doctor ID, queue date and token number.
- Check constraints for valid roles, token statuses and token numbers.
- Partial unique index preventing multiple active consultations for the same doctor.
- Composite index on doctor ID, queue date, status and token number for efficient queue retrieval.
- Additional indexes for patient and date-based lookups.

The schema is created automatically using the Flyway migration:

`backend/src/main/resources/db/migration/V1__create_initial_schema.sql`

Hibernate validates the schema rather than modifying it automatically.

## 6. Token Lifecycle

```mermaid
stateDiagram-v2
    [*] --> WAITING
    WAITING --> IN_CONSULTATION : Call next
    WAITING --> SKIPPED : Skip
    IN_CONSULTATION --> DONE : Complete
    IN_CONSULTATION --> SKIPPED : Skip
    DONE --> [*]
    SKIPPED --> [*]
```

Business rules:

- A newly issued token starts in WAITING status.
- Calling the next patient selects the lowest-numbered waiting token for the doctor and current queue date.
- Skipped and completed tokens are excluded from next-patient selection.
- A doctor cannot start another consultation while an active consultation exists.
- Only active consultations can be completed.
- Waiting or active tokens can be skipped.
- Doctors cannot modify tokens belonging to another doctor.

## 7. Concurrency Handling

Concurrent token issuance is handled using three complementary mechanisms.

### Pessimistic Locking

A pessimistic write lock is acquired on the selected doctor's database record. This serializes conflicting queue operations for the same doctor.

### Atomic Daily Counter

PostgreSQL's INSERT ON CONFLICT DO UPDATE RETURNING operation atomically creates or increments the counter.

```sql
INSERT INTO daily_token_counter
    (doctor_id, queue_date, last_token_number)
VALUES (?, ?, 1)
ON CONFLICT (doctor_id, queue_date)
DO UPDATE SET
    last_token_number =
        daily_token_counter.last_token_number + 1
RETURNING last_token_number;
```

Counter allocation and token persistence occur within the same transaction.

### Database-Level Uniqueness

A unique constraint on doctor ID, queue date and token number provides an additional database-level guarantee against duplicate token numbers.

The daily counter is scoped by doctor and date. A new date creates a new counter starting at 1 without deleting historical records.

The clinic business timezone is Asia/Kolkata.

## 8. Prerequisites

Install the following before running the application:

- Java Development Kit 21
- Maven 3.9+
- Node.js 22.12+ or a compatible newer version
- npm
- Docker Desktop or Docker Engine with Docker Compose
- Git

The development environment used Java 21, Maven 3.9, Node.js 24 and PostgreSQL 16.

## 9. Application Setup

The following commands are provided for Windows PowerShell.

Run the database, backend and frontend in separate terminals where necessary.

### Step 1: Environment Configuration

From the project root:

```powershell
Copy-Item .env.example .env
```

Open the root .env file and configure:

```properties
DB_USERNAME=clinic_user
DB_PASSWORD=your_local_database_password
JWT_SECRET=your_base64_encoded_secret
```

Generate a secure Base64-encoded JWT secret:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Copy the generated value into JWT_SECRET in the .env file.

Do not commit the actual .env file or share its contents.

### Step 2: Start PostgreSQL

From the project root:

```powershell
docker compose up -d
docker compose ps
```

Wait until the PostgreSQL container becomes healthy.

Database configuration:

| Property | Value |
|---|---|
| Container | clinic-postgres |
| Database | clinic_db |
| Host | localhost |
| Host port | 5433 |
| Container port | 5432 |

PostgreSQL data is persisted using a Docker named volume.

### Step 3: Start the Backend

From the project root, load the environment variables into the current PowerShell session:

```powershell
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
        [Environment]::SetEnvironmentVariable(
            $matches[1].Trim(),
            $matches[2].Trim(),
            "Process"
        )
    }
}
```

Navigate to the backend:

```powershell
cd backend
mvn spring-boot:run
```

Flyway automatically creates the required database schema on first startup.

Backend URL:

http://localhost:8080

The default database connection URL is:

```text
jdbc:postgresql://localhost:5433/clinic_db
```

It can be overridden using the DB_URL environment variable.

### Running the Backend in IntelliJ IDEA

Alternatively, import the backend Maven project into IntelliJ IDEA and create a Spring Boot or Java application run configuration.

Configure the following environment variables:

- DB_USERNAME
- DB_PASSWORD
- JWT_SECRET
- DB_URL (optional)

Add the following VM option:

```text
-Duser.timezone=UTC
```

The UTC JVM timezone avoids PostgreSQL timezone compatibility issues. Daily queue dates are independently calculated using Asia/Kolkata.

### Step 4: Load Sample Data

After the backend starts successfully and Flyway creates the tables, open another terminal at the project root.

```powershell
Get-Content scripts/seed-data.sql -Raw |
    docker exec -i clinic-postgres psql -U clinic_user -d clinic_db -v ON_ERROR_STOP=1
```

If a different database username was configured, replace clinic_user accordingly.

The seed script creates demonstration accounts and sample patients. It uses PostgreSQL's pgcrypto extension to generate BCrypt password hashes.

The script can be executed repeatedly without creating duplicate demo accounts or sample patients during normal sequential execution.

Existing accounts are not overwritten.

Tokens are intentionally not seeded so that token generation can be evaluated through the application.

### Step 5: Start the Frontend

Open a new terminal at the project root.

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

The frontend environment file should contain:

```properties
VITE_API_BASE_URL=http://localhost:8080/api
```

Open the application:

http://localhost:5173

The backend CORS configuration allows the frontend development origin http://localhost:5173.

If a different frontend origin is used, update the backend CORS configuration accordingly.

## 10. Demo Accounts

After running the seed script on a fresh database:

| Role | Email | Password |
|---|---|---|
| Receptionist | receptionist@clinic.com | Reception123! |
| Doctor - Dr. Anjali | doctor@clinic.com | Doctor123! |
| Doctor - Dr. John Mathew | john@clinic.com | Doctor123! |

These accounts are intended exclusively for local demonstration and evaluation.

The application also supports account registration through the registration page.

## 11. Frontend Routes

| Route | Access |
|---|---|
| / | Login |
| /register | Public registration |
| /receptionist | Receptionist only |
| /doctor | Doctor only |
| /display | Public live queue |
| /summary | Authenticated doctors and receptionists |

Authentication state is retained across browser refreshes using localStorage.

Protected routes restrict frontend access based on the authenticated role. Backend authorization is enforced independently.

## 12. REST API Overview

Base URL: http://localhost:8080/api

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |

### Receptionist Operations

| Method | Endpoint | Access |
|---|---|---|
| GET | /doctors | Authenticated |
| POST | /patients | Receptionist |
| GET | /patients | Receptionist |
| POST | /tokens | Receptionist |
| GET | /tokens?doctorId=2 | Receptionist |

### Doctor Operations

| Method | Endpoint | Access |
|---|---|---|
| GET | /doctor/queue | Doctor |
| GET | /doctor/active | Doctor |
| POST | /doctor/call-next | Doctor |
| PATCH | /tokens/{id}/complete | Doctor |
| PATCH | /tokens/{id}/skip | Doctor |

The active consultation endpoint returns HTTP 204 when no active consultation exists.

### Public Display

| Method | Endpoint | Access |
|---|---|---|
| GET | /public/doctors | Public |
| GET | /public/display/{doctorId} | Public |

### Daily Summary

| Method | Endpoint | Access |
|---|---|---|
| GET | /summary/daily | Doctor |
| GET | /summary/daily?doctorId=2 | Receptionist |

The summary endpoint accepts an optional date parameter in YYYY-MM-DD format.

Patient and queue listing endpoints support pagination using page and size query parameters.

Page numbering starts at zero.

### Example Login Request

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "receptionist@clinic.com",
  "password": "Reception123!"
}
```

Use the returned JWT for protected requests:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Example Patient Registration

```http
POST /api/patients
Content-Type: application/json
Authorization: Bearer <RECEPTIONIST_TOKEN>
```

```json
{
  "name": "Sample Patient",
  "phone": "9000000010"
}
```

### Example Token Issuance

```http
POST /api/tokens
Content-Type: application/json
Authorization: Bearer <RECEPTIONIST_TOKEN>
```

```json
{
  "patientId": 1,
  "doctorId": 2
}
```

Replace the example IDs with actual IDs returned by the application.

## 13. Validation and Error Handling

The backend uses Jakarta Bean Validation and centralized exception handling.

The application handles the following HTTP response statuses:

| Status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 204 | No active consultation |
| 400 | Invalid request or validation failure |
| 401 | Authentication required or invalid credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Business rule or data conflict |
| 500 | Unexpected server error |

Error responses include a timestamp, HTTP status, error description, message, request path and field validation errors where applicable.

Frontend forms provide validation, loading indicators, error messages, success feedback and empty states.

## 14. Security

The application implements:

- JWT-based stateless authentication.
- BCrypt password hashing.
- Spring Security role-based authorization.
- Backend enforcement of doctor-specific token ownership.
- Backend enforcement of doctor-specific summary access.
- Environment-based database credentials and JWT secret.
- DTO-based responses that exclude password hashes.
- Restricted CORS configuration.
- Public display responses that exclude patient-identifying information.

Public role selection during registration is permitted for demonstration purposes.

In a production deployment, doctor and receptionist accounts should be provisioned through an authorized administrator rather than unrestricted public registration.

## 15. Testing

### Automated Unit Tests

Six JUnit 5 and Mockito unit tests were executed successfully during development.

| Test | Result |
|---|---|
| Successful token issuance | Passed |
| Reject issuance for non-doctor user | Passed |
| Call next waiting patient | Passed |
| Reject call when consultation is active | Passed |
| Complete active consultation | Passed |
| Reject modification of another doctor's token | Passed |

Test classes:

- TokenServiceTest
- DoctorQueueServiceTest

### PostgreSQL Integration Test

TokenConcurrencyTest uses the actual Spring Boot application context and PostgreSQL database.

The test coordinates 20 concurrent token issuance service calls for the same doctor.

It verifies:

- Successful execution of all 20 calls.
- Unique token numbers.
- Sequential numbering from 1 to 20.
- Actual database persistence.
- Correct daily counter value.

Observed result:

```text
Generated token numbers:
[1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]

Concurrency test passed:
20 unique sequential tokens persisted.
```

The integration test creates temporary doctor and patient records and cleans them up after execution.

It should only be executed against a local development or dedicated test database.

### Running Unit Tests

From the backend directory:

```powershell
mvn "-Dtest=TokenServiceTest,DoctorQueueServiceTest" test
```

### Running the Concurrency Test

Ensure PostgreSQL is running and load the root .env variables into the current terminal using the environment-loading command in the setup section.

From the backend directory:

```powershell
mvn "-DargLine=-Duser.timezone=UTC" "-Dtest=TokenConcurrencyTest" test
```


### Running the Full Backend Test Suite

With PostgreSQL running and the environment variables configured:

```powershell
mvn "-DargLine=-Duser.timezone=UTC" test
```

Final verified test results:

| Metric | Result |
|---|---|
| Total tests | 8 |
| Passed | 8 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |
| Build status | SUCCESS |

All unit tests, the PostgreSQL concurrency integration test,
and the Spring Boot context-loading test passed successfully.

### Backend Packaging

After successfully executing the test suite:

```powershell
mvn package -DskipTests
```

The executable Spring Boot JAR was successfully generated:

`backend/target/backend-0.0.1-SNAPSHOT.jar`


### Frontend Production Build

From the frontend directory:

```powershell
npm run build
```

The frontend production build was successfully verified during development.

### Manual Functional Testing

The application was manually tested using Postman and the browser.

Scenarios included:

- User registration and login.
- Invalid credentials and role-based access restrictions.
- Patient registration and validation.
- Independent doctor token sequences.
- Patient queue pagination.
- Consultation completion and skipping.
- Correct next-patient selection after skipped tokens.
- Independent doctor queues.
- Public display without authentication.
- Automatic public display updates.
- Daily and historical summaries.
- Session persistence across browser refreshes.
- Repeated sample data script execution.

## 16. Evaluation Walkthrough

Suggested steps for evaluating the application:

1. Start PostgreSQL, backend and frontend.
2. Execute the sample data script.
3. Login as the receptionist.
4. Register a patient or select a sample patient.
5. Issue multiple tokens for Dr. Anjali.
6. Issue tokens for Dr. John and verify independent numbering.
7. Login as Dr. Anjali.
8. Call the next patient.
9. Complete or skip a consultation.
10. Skip a waiting patient and verify that Call Next selects the next eligible token.
11. Open the public display in a separate browser window.
12. Verify automatic queue updates.
13. Open the daily summary and verify consultation statistics.
14. Execute the automated tests, including the PostgreSQL concurrency test.

## 17. Assumptions and Design Decisions

- Each doctor maintains an independent daily queue.
- Daily queue dates are calculated using Asia/Kolkata.
- Historical token records are retained.
- Daily numbering resets through date-scoped counters rather than a scheduled deletion or reset job.
- A patient may receive multiple tokens.
- Only one consultation can be active for a doctor at a time.
- An unfinished consultation from a previous date must be completed or skipped before starting another consultation.
- Patients seen refers to tokens with DONE status.
- Average waiting time is calculated from token issuance to consultation start for completed consultations.
- Average waiting time is expressed in minutes and returns zero when no completed consultations are available.
- Public queue display uses five-second polling instead of WebSockets.
- Docker Compose is used for PostgreSQL; the backend and frontend run separately.
- Sample data is provided through an optional SQL script rather than a mandatory schema migration.

## 18. Known Limitations and Future Improvements

The implementation prioritizes the mandatory assignment requirements.

Potential improvements include:

- Emergency or priority token handling.
- SMS notification integration.
- Administrative queue reset functionality.
- WebSocket or Server-Sent Events for real-time updates.
- Administrator-controlled staff account provisioning.
- Refresh token support and HttpOnly cookie-based authentication.
- Patient search and improved selection across paginated results.
- Dedicated isolated integration test database or Testcontainers.
- Automated frontend tests.
- HTTP-level concurrent request testing.
- Additional automated tests for date rollover and queue ordering.
- Consistent snapshot reads for summary statistics under concurrent updates.
- Swagger/OpenAPI documentation.
- Complete frontend and backend Dockerization.
- Production monitoring, HTTPS and deployment configuration.

The concurrency test verifies simultaneous service-layer calls against PostgreSQL rather than concurrent HTTP requests.

The sample data script was verified for successful and repeated execution, and its generated BCrypt hash format was checked. Login using a freshly seeded account was not separately tested.

## 19. AI Usage Declaration

ChatGPT was used as an AI-assisted development tool during this assignment.

AI assistance included:

- Application architecture and database design discussions.
- Guidance on Spring Boot and React implementation.
- Code generation and refinement.
- JWT authentication and concurrency-handling approaches.
- Troubleshooting development and configuration issues.
- Automated test design and implementation.
- Documentation preparation.

I implemented and integrated the application in my local development environment, configured the required tools, executed the application, performed manual functional testing, ran the automated tests and verified the observed results.

The submitted implementation includes AI-assisted code. I take responsibility for the submitted solution and its design decisions.

## 20. Stopping the Application

Stop the backend and frontend processes using Ctrl+C in their respective terminals.

To stop PostgreSQL:

```powershell
docker compose down
```

The database volume is retained.

To completely remove the local database and its stored data:

```powershell
docker compose down -v
```

Warning: The second command permanently deletes the local PostgreSQL volume and its data. Use it only when a complete database reset is intended.

---

ClinicFlow – Clinic Token Queue System

