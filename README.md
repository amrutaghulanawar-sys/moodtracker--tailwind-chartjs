# MoodTracker (Vite + React + Tailwind + Chart.js)

Windows setup instructions

1. Ensure Node.js (>=16) & npm are installed. Check with:

   ```powershell
   node -v
   npm -v
   ```

2. Extract the zip and open the project folder in VS Code or a terminal.

3. Install dependencies:

   ```powershell
   npm install
   ```

4. Initialize Tailwind (already configured files included). If you want to regenerate config, run:

   ```powershell
   npx tailwindcss init -p
   ```

5. Start dev server:

   ```powershell
   npm run dev
   ```

6. Open the local dev URL printed by Vite (usually http://localhost:5173).

Enjoy! The app stores entries in your browser's localStorage. Multiple entries per day are supported.
