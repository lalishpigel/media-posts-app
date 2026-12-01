# Client (React + Vite)

הוראות הרצה מלאות נמצאות ב-README הראשי (בתיקייה שמעל).

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:3000
npm install
npm run dev              # http://localhost:5173
```

כל התקשורת עם השרת עוברת דרך `src/api/mainApi.js` (כותרת Authorization, שגיאות, 401).
