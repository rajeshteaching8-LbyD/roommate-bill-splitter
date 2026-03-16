# Master Prompts: Day 2 — Roommate Bill Splitter

---

## 🚀 Step 1: Initialize the Projects
Run these commands in your terminal to set up the folder structure.

```cmd
# Create the root folder and init Git
mkdir roommate-bill-splitter
cd roommate-bill-splitter
git init

# Create empty root files
type nul > docker-compose.yml
echo node_modules/ > .gitignore
echo .env >> .gitignore
echo dist/ >> .gitignore

# Setup Frontend (React + Vite)
npm create vite@latest splitter-frontend -- --template react
cd splitter-frontend
npm install
npm install axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
cd ..

# Setup Backend (NestJS)
npx @nestjs/cli new splitter-backend --skip-git --package-manager npm
cd splitter-backend
npm install @nestjs/typeorm typeorm pg class-validator class-transformer
npm install @nestjs/swagger swagger-ui-express
cd ..
```

---

## 🗺️ Step 2A: Planning Prompt (Paste First — Get the Sprint Plan)
Paste this **before** the build prompt. Walk through the plan on screen before any code is generated.

> "I have a React (Vite) frontend in `/splitter-frontend` and a NestJS backend in `/splitter-backend`, and an empty `docker-compose.yml` in the root. Before writing any code:
>
> 1. Read the existing folder structure and key files.
> 2. Create a clear **numbered implementation plan** — each item is one distinct phase of work (e.g. Phase 1: Docker + DB, Phase 2: NestJS Entities & Relations, Phase 3: Settlement Logic & API, Phase 4: React UI).
> 3. Explain how the One-to-Many relation works between Users and Expenses.
> 4. Do NOT write any code yet. Just output the plan.
>
> Wait for my confirmation before proceeding."

---

## ⚡ Step 2B: The One-Shot Build Prompt
After confirming the plan, paste this to execute all phases in one shot:

> "I have a React (Vite) frontend in `/splitter-frontend` and a NestJS backend in `/splitter-backend`, and an empty `docker-compose.yml` in the root.
>
> Build a **Roommate Bill Splitter** for Indian users.
>
> 1. **docker-compose.yml**: PostgreSQL with `db: splitter_db`, `user: postgres`, `password: password123`, `port: 5434`.
>
> 2. **Backend (NestJS)**:
>    - `User` entity: `id` (uuid), `name` (string).
>    - `Expense` entity: `id` (uuid), `description` (string), `amount` (decimal), `paidById` (uuid, Foreign Key mapping back to `User`).
>    - Set up **TypeORM Relations**: One `User` can have many `Expense` records. Many `Expense` records belong to one `User`.
>    - API Endpoints needed:
>      - `POST /users` — add a roommate
>      - `GET /users` — get all roommates
>      - `POST /expenses` — add an expense (must include `paidById`)
>      - `GET /expenses` — get all expenses detailing who paid
>      - `GET /settlements` — The Algorithm: Sum all expenses. Divide by total users to find 'Per Person Share'. For each user, subtract the Per Person Share from what they actually paid. Return an array of objects: `{ userId, name, paid, share, balance }`. A positive balance means the group owes them money. A negative balance means they owe money.
>    - Enable CORS. Connect TypeORM to the DB with `synchronize: true`.
>    - Enable complete Swagger documentation at `/api`. Use `@ApiProperty` and `@ApiResponse`.
>
> 3. **Frontend (React + Tailwind)**:
>    - Dark theme, modern card-based layout. Three main sections:
>    - **Section A (Roommates)**: Input to add a new roommate `name`, and a list showing current roommates.
>    - **Section B (Expenses)**: Form to add an expense (description, amount, and a dropdown selecting which Roommate paid). Below it, a list of all expenses.
>    - **Section C (Settlements)**: A clean summary card showing the total group expense, the per-person share, and a list of who owes money (red text) and who is owed money (green text).
>    - Use `axios` to talk to `http://localhost:3000`.
>
> Give me all the code and the final run commands."

---

## ▶️ Step 3: Start the App
After the AI writes the code, run:

```
# 1. Start Database
docker-compose up -d

# 2. Start Backend
cd splitter-backend && npm run start:dev

# 3. Start Frontend
cd splitter-frontend && npm run dev
```

---

## ✨ Enhancement — Payment Reminders (Optional)

> "Add a **Payment Reminder** feature to the React UI:
> - In the Settlements section, next to any user who has a negative balance (they owe money), add a 'Send Reminder' button.
> - When clicked, the button should simply trigger a browser `alert()` saying: 'Reminder sent to {name} via WhatsApp to pay ₹{amount_owed}.'
>
> Give me the updated React component."
