# TrustFund – Transparent Donation System

TrustFund is a transparent donation platform being developed for **UniHack 2026**. The project combines a web application, a PostgreSQL-backed API, and Cardano Preprod transaction verification.

> **Development status:** This README describes the implementation completed so far. The project is still under development and has not yet been confirmed as production-ready.

## Project Overview

TrustFund is intended to let public users create accounts, sign in, browse fundraising campaigns, and make donations. The backend stores user and donation records, while Cardano Preprod transaction verification is used during the current donation workflow.

## Target Audience

TrustFund is designed for:

- Individuals who want to support fundraising campaigns.
- Charitable organizations and community fundraising groups.
- Campaign organizers who need a platform to present their fundraising activities.
- Donors who value transparency and transaction verification.

## Sustainability

TrustFund aims to support sustainable and transparent digital fundraising by:

- Using blockchain transaction verification to improve donation transparency.
- Providing a centralized platform for managing campaign and donation information.
- Using open-source technologies to support future development and improvements.
- Creating opportunities to extend the platform with additional campaigns and community-focused features.

These are the project's intended sustainability goals. Further development, maintenance, and deployment planning will be required for long-term operation.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Lucide React

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- bcryptjs for password hashing
- JSON Web Tokens (JWT) for authentication

### Blockchain
- Cardano Preprod test network
- Mesh SDK
- Blockfrost API for transaction lookup and verification
- Eternl browser wallet integration

## Implemented Features

### User accounts and authentication
- Public user registration endpoint: `POST /api/auth/register`
- User login endpoint: `POST /api/auth/login`
- Authenticated profile endpoint: `GET /api/auth/me`
- Passwords are hashed by the backend using bcryptjs.
- The backend issues JWTs after successful registration and login.
- The frontend Register and Login form has been connected to the backend API.
- A test account was successfully created through the website.

**Current testing note:** Registration has been tested successfully. A separate login test and authenticated-session verification are still to be completed.

### Campaigns
- Campaign data is served through the backend API.
- The backend currently returns active campaign records from PostgreSQL.

### Donations and Cardano verification
- Donation API endpoints are implemented.
- The backend checks a submitted Cardano transaction hash through Blockfrost.
- A transaction must send at least 1 tADA to the configured receiving address to pass the current verification check.
- Verified donation records are saved in PostgreSQL.
- The current donation form workflow uses a transaction hash for verification.

**Important:** A complete wallet-to-wallet donation flow (building, signing, and submitting a transaction from the website) has not yet been confirmed as complete.

## Local Development Setup

### Requirements
- Node.js and npm
- PostgreSQL
- A Cardano Preprod Blockfrost project/API key for transaction verification
- Eternl browser wallet for testing wallet connectivity

### 1. Clone the repository

```bash
git clone https://github.com/CoinCeylon/Trust-Fund.git
cd Trust-Fund
```

### 2. Install frontend dependencies

Run this command from the project root:

```bash
npm install
```

### 3. Configure the backend

Create a `.env` file inside the `backend` directory. Add the required values locally:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/trustfund"
JWT_SECRET="replace-with-a-long-random-secret"
BLOCKFROST_API_KEY="your-cardano-preprod-project-key"
CARDANO_RECEIVING_ADDRESS="your-cardano-preprod-receiving-address"
CORS_ORIGIN="http://localhost:5173"
```

Use your own local PostgreSQL credentials and Cardano Preprod configuration. **Never commit `.env` files, API keys, passwords, JWT secrets, wallet seed phrases, or private keys to GitHub.**

### 4. Install backend dependencies

```bash
cd backend
npm install
```

Ensure the PostgreSQL database and Prisma schema are configured before starting the backend. Generate the Prisma client:

```bash
npx prisma generate
```

If the database has not yet been initialized, apply the project's Prisma schema using the database setup procedure agreed by the team.

### 5. Start the backend

From the `backend` directory:

```bash
npm run dev
```

The backend is expected to run at:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/api/health
```

### 6. Start the frontend

Open a second terminal at the project root:

```bash
npm run dev
```

The Vite development server is expected at:

```text
http://localhost:5173
```

The frontend uses `http://localhost:5000` as its default API base URL. To override it, create a root `.env` file with:

```env
VITE_API_URL=http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |
| GET | `/api/auth/me` | Get the authenticated user's profile |
| GET | `/api/campaigns` | Retrieve campaigns |
| POST | `/api/donations` | Submit a donation record for verification |
| GET | `/api/cardano/verify/:txHash` | Verify a Cardano transaction hash |

The `/api/auth/me` endpoint requires a valid bearer token. Other endpoint requirements should be checked in the backend route/controller implementation.

## Cardano Test Network

The current blockchain integration is configured for **Cardano Preprod**. Donations made with test ADA (tADA) are test-network transactions and do not represent real-money donations.

Do not use mainnet funds for development testing. Always verify the receiving address and amount before approving any wallet transaction.

## Current Project Status

| Area | Status |
|---|---|
| React frontend | Implemented; production build succeeds |
| Express backend | Implemented and runs locally |
| PostgreSQL + Prisma | Configured; campaign API is returning database records |
| Public registration | Connected to backend; test registration succeeded |
| Login | Connected to backend; separate login test pending |
| JWT authentication | Backend endpoints and middleware implemented |
| Campaign API | Working locally |
| Cardano Preprod verification | Implemented; test transaction verification available |
| Donation database save | Implemented after successful transaction verification |
| Complete wallet transaction flow | Not yet confirmed |
| Production deployment and security review | Pending |

## Security and Development Notes

- Keep all secrets in local environment files and out of version control.
- Use a strong, unique `JWT_SECRET` in any shared or deployed environment.
- Do not use development fallback secrets in production.
- Restrict CORS to trusted frontend origins before deployment.
- Add appropriate request validation, rate limiting, and authentication/authorization checks before public production use.
- Do not store wallet seed phrases or private keys in the application.
- Test donations on Cardano Preprod only during development.

## Repository

Official GitHub repository: https://github.com/CoinCeylon/Trust-Fund

## License

This project is licensed under the Apache License, Version 2.0.

See the [LICENSE](LICENSE) file for the full license text.

## Demo Video

[Watch the TrustFund Demo](https://youtu.be/ZM3A7QxuKvY)
