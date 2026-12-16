DSA Tracker – Frontend
Frontend for DSA Tracker Application built using React + Vite + Tailwind CSS.

Tracks DSA questions, revision progress, platform stats and provides a clean dashboard for interview prep.

Tech Stack
React

Vite

Tailwind CSS

React Router

Axios

Recharts

Features
Authentication with OTP

Dashboard with stats & charts

Add / Edit / Delete DSA questions

Revision tracking

Dark / Light mode

Platform stats (LeetCode, Codeforces)

Code playground

Setup
cd frontend
npm install
npm run dev
Runs on: http://localhost:5173

Backend: http://localhost:3000

Build
npm run build
npm run preview

Installable app

The production build includes a web app manifest, app icons, and a service worker. For a local install test, run `npm run build` and `npm run preview`, then open the displayed localhost URL and use your browser's Install app option. Deployed sites must use HTTPS. iPhone and iPad users can open the site in Safari and select Share > Add to Home Screen.

The service worker keeps the app shell and previously loaded static files available offline. Sign-in, saved data, and all other backend/API features still require a network connection. The service worker is only registered in production, so Vite development mode does not start a development worker or Workbox overlay.
