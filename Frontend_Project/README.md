# Event Management Frontend

React + TypeScript (Vite) frontend to interact with the provided .NET backend APIs.

## Features
- Authentication (login) storing JWT in memory (Zustand)
- Public Event listing
- User registration & join event
- User dashboard: joined events & assign access option (triggers QR email)
- Admin dashboard: create event, list events, add access options
- Basic responsive layout & navigation

## Adjust Backend URL
Update `vite.config.ts` proxy target if backend runs on different port.

## Install & Run
```powershell
npm install
npm run dev
```
Open http://localhost:5173

## Build
```powershell
npm run build
npm run preview
```

## Environment Variables (optional)
Create `.env`:
```
VITE_API_BASE=/api
```
Then modify `http.ts` to use it.

## Hardening / Next Steps
- Persist auth to localStorage
- Add form validation & toasts
- Add delete/update event & remove access UI
- Handle 401 globally & refresh tokens
- Add tests (Vitest / React Testing Library)

