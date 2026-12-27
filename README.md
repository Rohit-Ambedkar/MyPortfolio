# Rohit Kumar Ambedkar — MERN Portfolio

Full-stack portfolio built with MongoDB, Express, React and Node.js.

## Requirements
- Node.js LTS
- MongoDB Community Server running locally OR a free MongoDB Atlas cluster
- VS Code (recommended)

## Setup (Windows PowerShell)
1. Extract this ZIP and open the `rohit-mern-portfolio` folder in VS Code.
2. Open a terminal in the project root.
3. Install root helper:
   ```bash
   npm install
   ```
4. Install frontend and backend packages:
   ```bash
   npm run install-all
   ```
5. Copy `server/.env.example` to `server/.env`.
6. Keep the local MongoDB URI or replace MONGO_URI with your MongoDB Atlas connection string.
7. Start both apps from the root:
   ```bash
   npm run dev
   ```
8. Open `http://localhost:5173`. Backend health check: `http://localhost:5000/api/health`.

## Important personalization
- Replace GitHub/LinkedIn links in `client/src/App.jsx`.
- Add your real email address and college name / graduation year.
- Update skill labels to match your actual proficiency.
- The contact form saves submissions in MongoDB. It does not send email.
- Projects are served by Express. The API shows two starter project cards if the Projects collection is empty.

## MongoDB Atlas
Create a free cluster at https://www.mongodb.com/atlas, create a database user, allow your current IP in Network Access, then copy the Node.js connection string into `server/.env` as MONGO_URI. Replace `<password>` with your database user's password and URL-encode special characters.

## Production note
For public deployment, deploy the React client and Node server separately, configure `VITE_API_URL` to the deployed API URL, set `CLIENT_URL` on the server, and use MongoDB Atlas. Never upload `.env` or database credentials to GitHub.
