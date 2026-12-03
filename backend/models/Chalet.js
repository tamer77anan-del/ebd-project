import mongoose from "mongoose";

const chaletSchema = new mongoose.Schema({
  name: { type: String, required: true },
  area: { type: String, required: true },
  pricePerWeek: { type: Number, required: true },
  weeks: { type: Number, required: true },
  owners: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      share: { type: Number, required: true },
    },
  ],
});

const Chalet = mongoose.model("Chalet", chaletSchema);

export async function getAllChalets() {
  return Chalet.find();
}

export async function getChaletById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Chalet.findById(id);
}

export async function addChalet(data) {
  return Chalet.create(data);
}

export async function updateChalet(id, data) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Chalet.findByIdAndUpdate(id, data, {
    returnDocument: "after",
  });
}

export async function removeChalet(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Chalet.findByIdAndDelete(id);
}

export function isOwner(chalet, userId) {
  const found = chalet.owners.find((owner) => String(owner.user) === String(userId));
  if (!found) return false;
  return true;
}
