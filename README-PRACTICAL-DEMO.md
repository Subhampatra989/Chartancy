# Chartancy — Frontend Practical Demo

This package contains **frontend files only**. It is configured for an offline-friendly practical demonstration and does not require the original backend or PostgreSQL.

## Run
1. Extract this ZIP.
2. Open the extracted `frontend` folder in VS Code.
3. Open a terminal in that folder.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Demo login
Password for all roles: `Demo@1234`

- Admin: `admin@chartancy.demo`
- CA: `aman@firmca.in`
- Junior CA: `priya@firmca.in`
- Client: `client@chartancy.demo` (use **Client login**)

## Important
- The original UI, styling, navigation and page components are retained.
- Demo data and CRUD interactions are stored in browser localStorage.
- This is a frontend practical/demo build, not a production backend. Data is local to the browser.
- Use the app's Logout button to switch roles. Use browser localStorage clear if you want to reset demo data.
