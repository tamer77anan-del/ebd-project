import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, default: "guest" },
});

const User = mongoose.model("User", userSchema);

export async function addUser(data) {
  return User.create(data);
}

export async function getUserByEmail(email) {
  return User.findOne({ email: String(email) });
}

export async function getUserById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return User.findById(id);
}
