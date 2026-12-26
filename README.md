# Travel Buddy Finder – React frontend (connected to the Spring Boot backend)

1. Start MySQL and the backend first (see `../backend/README.md`) – it must run on http://localhost:8080.
2. In this folder: `npm install` then `npm run dev`, open the URL shown (http://localhost:5173).
3. If the backend uses another address, edit `.env` (`VITE_API_URL`).

Sign in with the demo account `kiran@example.com` / `Password@123` or the admin `admin@travelbuddy.com` / `Admin@123`.

Key files: `src/api/client.js` (fetch + JWT), `src/api/mappers.js` (API → UI shape), `src/context/AuthContext.jsx` (login state).
# TravelBuddy_Frontend
