import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { addUser, getUserByEmail } from "../models/User.js";

function makeToken(user) {
  return jwt.sign(
    { id: user._id, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

function session(user) {
  return {
    token: makeToken(user),
    user: { id: user._id, name: user.name, role: user.role },
  };
}

export async function handleRegister(req, res) {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "name, email and password are required" });
  }
  if (role && role !== "owner" && role !== "guest") {
    return res.status(400).json({ error: "role must be owner or guest" });
  }
  if (await getUserByEmail(email)) {
    return res.status(409).json({ error: "This email is already registered" });
  }
  const hash = await bcrypt.hash(String(password), 10);
  const user = await addUser({ name, email, password: hash, role: role || "guest" });
  res.status(201).json(session(user));
}

export async function handleLogin(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  const user = await getUserByEmail(email);
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  res.json(session(user));
}
