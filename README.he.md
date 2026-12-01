# Media & Posts Management App

[English](README.md) | **עברית**

אפליקציית ניהול משימות, פוסטים, תגובות ואלבומי תמונות.

* **שרת:** Node.js + Express 5 + MySQL, אימות JWT, סיסמאות עם bcrypt (`server/`)
* **לקוח:** React 19 + Vite + React Router (`client/`)

```
media-posts-app/
├── client/              # React
├── server/              # Express API
│   ├── config/          # env + חיבור ל-MySQL
│   ├── controllers/     # לוגיקת הבקשות + בדיקות קלט והרשאות
│   ├── middleware/      # אימות JWT, טיפול בשגיאות
│   ├── models/          # שאילתות SQL
│   ├── routes/
│   ├── scripts/         # initDb.js, seed.js
│   └── utils/
└── database/
    ├── schema.sql       # הטבלאות
    └── seed-data.json   # נתוני הדגמה (4 משתמשים עם פוסטים, משימות ואלבומים)
```

## הרצה

דרישות: Node.js 20+ ו-MySQL 8 (או MariaDB 10.5+) שרץ אצלך.

```bash
# 1. התקנות
npm run install:all

# 2. הגדרות שרת
cd server
cp .env.example .env
#   מלאו MYSQL_USER / MYSQL_PASSWORD ו-JWT_SECRET (מחרוזת אקראית, 16+ תווים):
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
cd ..

# 3. הגדרות לקוח
cp client/.env.example client/.env

# 4. יצירת הטבלאות + ייבוא נתוני ההדגמה
npm run db:setup          # !!! מוחק את הטבלאות של האפליקציה ובונה מחדש

# 5. הרצה (שרת על :3000, לקוח על :5173)
npm run dev
```

> אם יש לך מסד `my_app` מהשרת הישן: `db:setup` מוחק אותו ובונה מחדש במבנה החדש. אם יש בו מידע שחשוב לך, גבה קודם, או הגדר `MYSQL_DATABASE` לשם אחר.

אפשר לבדוק את הייבוא בלי מסד: `node server/scripts/seed.js --dry`.

### משתמשי הדגמה
`Bret` / `hildegard.org`, `Antonette` / `anastasia.net` (או הרשמה כמשתמש חדש).
הסיסמאות נשמרות כ-hash של bcrypt.

## API

כל הנתיבים, חוץ מהשלושה הראשונים, דורשים `Authorization: Bearer <token>`.
משתמש יכול לשנות / למחוק רק רשומות שלו (403 אחרת).

| Method | Path | תיאור |
|---|---|---|
| GET | `/users/exists?username=` | האם שם המשתמש תפוס → `{exists}` |
| POST | `/users` | הרשמה (כולל כתובת וחברה) → `{token, user}` |
| POST | `/users/login` | התחברות → `{token, user}` |
| GET | `/users/:id` | הפרופיל המלא (של המשתמש עצמו בלבד) |
| GET / POST | `/todos` , `/todos?userId=` | המשימות שלי / יצירה |
| PATCH / DELETE | `/todos/:id` | עדכון חלקי (`title` ו/או `completed`) / מחיקה |
| GET / POST | `/posts` | כל הפוסטים / יצירה (`title`, `body`) |
| PATCH / DELETE | `/posts/:id` | עדכון / מחיקה (מוחק גם את התגובות) |
| GET / POST | `/comments?postId=` , `/comments` | תגובות של פוסט / יצירה (`postId`, `body`) |
| PATCH / DELETE | `/comments/:id` | עדכון / מחיקה |
| GET / POST | `/albums?userId=` , `/albums` | האלבומים שלי / יצירה |
| GET / PATCH / DELETE | `/albums/:id` | אלבום (שלי בלבד) |
| GET | `/photos?albumId=&_start=&_limit=` | תמונות באלבום, עם עימוד |
| POST | `/photos` | הוספת תמונה (`albumId`, `title`, `url`) |
| PATCH / DELETE | `/photos/:id` | עדכון / מחיקה |
| GET | `/health` | בדיקת חיים |

## מה שונה לעומת הפרויקטים המקוריים

**שרת (מפרויקט 1) - מה תוקן / נוסף**
* נוספו אלבומים ותמונות (לא היו בכלל), ו-`GET /users/:id` שהלקוח קורא לו.
* סיסמאות: bcrypt במקום טקסט גלוי בעמודה של 15 תווים. התחברות מחזירה JWT.
* הרשאות: אי אפשר לערוך / למחוק נתונים של משתמש אחר. `userId`, שם ואימייל של מגיב נקבעים מהטוקן, לא מהגוף.
* שמות שדות אחידים עם הלקוח: `body` (לא `content`), `completed` כ-boolean (לא 0/1), כתובת וחברה במבנה מקונן.
* `PATCH` חלקי: קודם עדכון של `completed` בלבד מחק את `title`.
* מחיקת פוסט / אלבום / משתמש מוחקת את התלויים בו (`ON DELETE CASCADE`) במקום להיכשל ב-500.
* בדיקות קלט, קודי שגיאה נכונים (400/401/403/404/409), טיפול מרוכז בשגיאות, CORS מוגבל ללקוח.
* הוסרו טבלאות קישור שלא היו בשימוש (`posts_of_user`, `todos_of_user`, `comments_of_posts`).
* שמות: `modoules` → `models`, `commentRoure` → `commentRoutes`.

**לקוח (מפרויקט 2) - מה שונה**
* `api/mainApi.js` שולח את הטוקן בכל בקשה, מטפל ב-204, ומחזיר שגיאה עם קוד HTTP; טוקן שפג מחזיר למסך ההתחברות.
* התחברות / הרשמה מול `/users/login` ו-`/users` (הסיסמה כבר לא נשמרת בשדה `website`).
* מחיקת פוסט היא בקשה אחת; השרת מוחק את התגובות (קודם הלקוח מחק אותן אחת-אחת, וזה היה נכשל על תגובות של אחרים).
* בעלות על תגובה נקבעת לפי `userId` ולא לפי אימייל; ביצירת תגובה נשלח רק `postId` ו-`body`.
* סיסמה חדשה: לפחות 6 תווים. אלבום של משתמש אחר מציג "אין הרשאה" (403).
* כתובת השרת ברירת מחדל: `http://localhost:3000`.

## מה עוד כדאי (לא נכלל)
* Rate-limit על `/users/login` (למשל `express-rate-limit`) ו-`helmet` לפני פריסה לאינטרנט.
* שמירת הטוקן ב-cookie מסוג httpOnly במקום localStorage.
* אם תריצו מאחורי HTTPS / דומיין אחר: עדכנו `CLIENT_ORIGIN` ו-`VITE_API_URL`.
