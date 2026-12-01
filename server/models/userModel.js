import db from "../config/db.js";

// הלקוח מצפה למבנה מקונן (address / company) כמו ב-json-server
function toUser(row) {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    address: {
      street: row.street ?? "",
      suite: row.suite ?? "",
      city: row.city ?? "",
      zipcode: row.zipcode ?? "",
      geo: { lat: row.lat ?? "", lng: row.lng ?? "" },
    },
    company: {
      name: row.companyName ?? "",
      catchPhrase: row.catchPhrase ?? "",
      bs: row.bs ?? "",
    },
  };
}

export async function usernameExists(username) {
  const [rows] = await db.query("SELECT 1 FROM users WHERE username = ? LIMIT 1", [username]);
  return rows.length > 0;
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

// לצורך התחברות בלבד: מחזיר גם את ה-hash
export async function findForLogin(username) {
  const [rows] = await db.query(
    `SELECT u.*, p.passwordHash
       FROM users u
       JOIN passwords p ON p.userId = u.id
      WHERE u.username = ?`,
    [username]
  );
  return rows[0] ? { user: toUser(rows[0]), passwordHash: rows[0].passwordHash } : null;
}

// יוצר משתמש וסיסמה באותה טרנזקציה: או שניהם או אף אחד
export async function createUser({ username, name, email, phone, address, company, passwordHash }) {
  const conn = await db.getConnection();
  let userId;
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO users
         (username, name, email, phone, street, suite, city, zipcode, lat, lng, companyName, catchPhrase, bs)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        username,
        name,
        email,
        phone,
        address.street,
        address.suite,
        address.city,
        address.zipcode,
        address.lat,
        address.lng,
        company.name,
        company.catchPhrase,
        company.bs,
      ]
    );
    userId = result.insertId;
    await conn.query("INSERT INTO passwords (userId, passwordHash) VALUES (?, ?)", [
      userId,
      passwordHash,
    ]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  return findById(userId);
}
