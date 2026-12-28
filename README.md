# FlowDesk

**A healthcare discovery and clinic workflow platform** built as a collaborative hackathon project by **Fab4**.

## Live demo

**Try FlowDesk:** [https://flowdesk-blond-beta.vercel.app/](https://flowdesk-blond-beta.vercel.app/)

The application is deployed on **Vercel**, with **Neon PostgreSQL** providing the hosted database used by the deployed application.

FlowDesk brings doctor discovery, appointment booking, and clinic operations together in one web application. It includes separate experiences for patients, doctors, clinics, and administrators.

> **Project notice:** FlowDesk is an educational/demo project. All doctors, clinics, and reviews shown as demo data are fictional. Do not use it to make medical decisions or enter real patient information. The project has not been reviewed for healthcare-regulatory compliance.

## Features

- **Doctor discovery:** Search for doctors and filter by specialty, location, experience, rating, and consultation fee.
- **Location-aware search:** Map-based doctor discovery using Leaflet and OpenStreetMap.
- **Appointment booking:** View available slots and book, reschedule, or cancel appointments.
- **Role-based dashboards:** Separate dashboards for patients, doctors, clinics, and administrators.
- **Clinic workflows:** Manage clinic information, doctors, appointments, and availability.
- **Doctor profiles:** Maintain professional details, specialties, consultation fees, and availability.
- **Reviews:** Patients can submit reviews associated with their appointments.
- **AI-assisted clinic summary:** Optional Gemini integration, with a rule-based fallback.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Maps | Leaflet, OpenStreetMap |
| AI integration | Google Gemini API (optional) |
| Application hosting and deployment | Vercel |
| Hosted production database | Neon (PostgreSQL) |

## Run locally

### Prerequisites

- Node.js and npm
- PostgreSQL locally, or a Neon PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/Dhairya2203/FlowDesk2.git
cd FlowDesk2
```

### 2. Configure and start the backend

```bash
cd backend
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env`.

Set the required values in `backend/.env`:

- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `DEMO_PASSWORD`

Then run the database migrations, seed demo data, and start the server:

```bash
npm run migrate
npm run seed
npm run dev
```

The backend runs on port **4000** by default. The `npm run reset` script restores demo data.

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Demo accounts

The demo password is the value configured as `DEMO_PASSWORD`.

| Role | Demo account |
|---|---|
| Patient | `patient@demo.flowdesk.test` |
| Clinic | `clinic1@demo.flowdesk.test` |
| Pending clinic | `clinic-pending@demo.flowdesk.test` |
| Admin | The `ADMIN_EMAIL` configured in your environment |

Additional demo clinic accounts are `clinic2@demo.flowdesk.test` through `clinic5@demo.flowdesk.test`.

The first admin account is created by the seed script using environment variables. There is no public admin sign-up.

**Security:** Never commit your `.env` file or share real credentials. Use demo credentials only.

## Deployment

The live FlowDesk application is deployed on Vercel at [flowdesk-blond-beta.vercel.app](https://flowdesk-blond-beta.vercel.app/). Its hosted PostgreSQL database is provided by Neon. Vercel serves the deployed application, while Neon hosts the database that stores application data. The same setup can be reproduced for another deployment:

1. Create a Neon PostgreSQL database and copy its connection string.
2. Configure the backend environment locally with the Neon `DATABASE_URL` and the required secrets.
3. Run the migrations and seed script against the database:
   ```bash
   cd backend
   npm install
   npm run migrate
   npm run seed
   ```
4. Push the project to GitHub. Confirm that secrets and local environment files are excluded from version control.
5. Import the repository into Vercel. Keep the repository root as the project root; the included `vercel.json` handles build and routing.
6. Add the required environment variables in Vercel: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Add `DEMO_PASSWORD` if you need to seed demo accounts, and optionally `GEMINI_API_KEY` and `GEMINI_MODEL` for the AI integration.
7. Deploy the project.

The frontend and API are served from the same domain in this deployment setup, so a separate CORS configuration is not required.

## Project notes and limitations

- Uploaded photos and documents are stored as base64 data in PostgreSQL; configured size limits are 250 KB per image and 600 KB per document.
- Rate limiting is held in memory per serverless instance, so it is suitable for a demo but is not a robust production-wide rate limiter.
- Appointment slots are generated for 14 days from each doctor's availability rules, using the Asia/Kolkata timezone. Re-save availability to extend the generated window.
- OpenStreetMap tiles are subject to the provider's usage policy.
- Gemini usage depends on API availability and quota; the application includes a fallback for the clinic summary.

## API reference

See [docs/API.md](docs/API.md) for the API reference.

## Manual test flow

A basic end-to-end test:

1. Search for **Cardiology** and inspect the map markers.
2. Book an available slot as a guest.
3. Try booking the same slot in another session and verify that the conflict is handled.
4. Sign in as a patient and try rescheduling or cancelling the appointment.
5. Sign in as a clinic and confirm or complete an appointment.
6. Update doctor availability and try the clinic summary.
7. Register a new clinic and approve it through the admin account.
8. Verify that the approved clinic appears in search.

---

**Built collaboratively by Fab4** as a hackathon project.
