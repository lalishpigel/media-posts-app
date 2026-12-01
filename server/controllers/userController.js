import bcrypt from "bcrypt";
import * as User from "../models/userModel.js";
import { signToken } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import {
  bodyObject,
  optionalObject,
  optionalString,
  requiredEmail,
  requiredString,
  toId,
} from "../utils/validate.js";

const BCRYPT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 72; // מגבלת bcrypt

// משווים מול hash מזויף כשהמשתמש לא קיים, כדי שזמן התגובה לא יחשוף אם שם המשתמש קיים
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

const sessionUser = (user) => ({
  id: user.id,
  username: user.username,
  name: user.name,
  email: user.email,
});

// GET /users/exists?username=...   (פתוח: נדרש להרשמה)
export async function usernameExists(req, res) {
  const username = requiredString(req.query.username, "username", 50);
  res.json({ exists: await User.usernameExists(username) });
}

// POST /users   -> { token, user }
export async function register(req, res) {
  const body = bodyObject(req);
  const address = optionalObject(body.address, "address");
  const geo = optionalObject(address.geo, "address.geo");
  const company = optionalObject(body.company, "company");

  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new HttpError(
      400,
      `password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`
    );
  }

  const data = {
    username: requiredString(body.username, "username", 50),
    name: requiredString(body.name, "name", 100),
    email: requiredEmail(body.email),
    phone: optionalString(body.phone, "phone", 30),
    address: {
      street: optionalString(address.street, "address.street", 100),
      suite: optionalString(address.suite, "address.suite", 50),
      city: optionalString(address.city, "address.city", 60),
      zipcode: optionalString(address.zipcode, "address.zipcode", 20),
      lat: optionalString(geo.lat, "address.geo.lat", 20),
      lng: optionalString(geo.lng, "address.geo.lng", 20),
    },
    company: {
      name: optionalString(company.name, "company.name", 100),
      catchPhrase: optionalString(company.catchPhrase, "company.catchPhrase", 255),
      bs: optionalString(company.bs, "company.bs", 255),
    },
    passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
  };

  let user;
  try {
    user = await User.createUser(data);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") throw new HttpError(409, "Username already taken");
    throw err;
  }
  res.status(201).json({ token: signToken(user), user: sessionUser(user) });
}

// POST /users/login   -> { token, user }
export async function login(req, res) {
  const body = bodyObject(req);
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!username || !password) {
    throw new HttpError(400, "username and password are required");
  }

  const found = await User.findForLogin(username);
  const matches = await bcrypt.compare(password, found ? found.passwordHash : DUMMY_HASH);
  if (!found || !matches) {
    // אותה הודעה גם למשתמש לא קיים וגם לסיסמה שגויה
    throw new HttpError(401, "Invalid username or password");
  }
  res.json({ token: signToken(found.user), user: sessionUser(found.user) });
}

// GET /users/:id   (משתמש רואה רק את הפרטים של עצמו)
export async function getUser(req, res) {
  const id = toId(req.params.id);
  if (id !== req.user.id) throw new HttpError(403, "You do not have permission to do this");
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, "User not found");
  res.json(user);
}
