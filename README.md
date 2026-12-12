# CESS Nepal website (React + Express)

## Run locally
Frontend (terminal 1):
    npm install
    npm run dev          # http://localhost:5173

Backend (terminal 2):
    cd server
    npm install
    cp .env.example .env # fill in SMTP_USER, SMTP_PASS, MAIL_TO
    npm start            # http://localhost:5000

The Vite dev server proxies /api to port 5000, so the contact form works with no extra setup.

## Edit content
Everything (text, team, events, email, social links) is at the top of src/App.jsx.

## Deploy
- Frontend: Vercel or Netlify. Set VITE_API_URL to your backend URL.
- Backend: Render or Railway. Set the .env values as environment variables and CLIENT_ORIGIN to your site URL.
- Never commit server/.env.
