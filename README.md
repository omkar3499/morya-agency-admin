# Morya AI — Secure Live Search Backend

This repository has been reset to a clean Morya AI starter project.

## Features
- Node.js + Express backend
- OpenAI Responses API
- Built-in `web_search` tool, used automatically when current/changing information is needed
- API key stays on the server in `.env`
- Helmet security headers, CORS allowlist and rate limiting
- Marathi, Hindi and English responses
- Source links returned with web-grounded answers

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your OpenAI API key to `.env`.
5. Set `ALLOWED_ORIGIN` to your real website origin.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Important
- This code is committed to GitHub but is not deployed to a public server.
- A separate OpenAI API account and billing are required; ChatGPT subscription does not include API usage.
- Never commit `.env` or put API keys in browser code.
- Before production, configure HTTPS, hosting secrets, correct CORS origin, monitoring, privacy/retention policy and stronger abuse protection.
- Live inventory, customer accounts, order tracking, payments and repair status are not connected yet.
