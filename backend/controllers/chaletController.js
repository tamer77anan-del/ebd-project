import {
  getAllChalets,
  getChaletById,
  addChalet,
  updateChalet,
  removeChalet,
  isOwner,
} from "../models/Chalet.js";
import { getUserById, getUserByEmail } from "../models/User.js";
import { getBookingsByChalet, removeBooking, removeBookingsByChalet } from "../models/Booking.js";
import { removeExpensesByChalet } from "../models/Expense.js";

async function withOwnerNames(chalet) {
  const owners = [];
  for (let i = 0; i < chalet.owners.length; i++) {
    const owner = chalet.owners[i];
    const user = await getUserById(owner.user);
    owners.push({
      user: owner.user,
      name: user ? user.name : "Unknown",
      share: owner.share,
    });
  }
  return {
    _id: chalet._id,
    name: chalet.name,
    area: chalet.area,
    pricePerWeek: chalet.pricePerWeek,
    weeks: chalet.weeks,
    owners: owners,
  };
}

function checkChaletData(data) {
  if (!data.name || !data.area || !data.pricePerWeek || !data.weeks) {
    return "Name, area, price and number of weeks are required";
  }
  const price = Number(data.pricePerWeek);
  const weeks = Number(data.weeks);
  if (!price || price < 0 || price % 1 !== 0 || price > 100000000) {
    return "The price must be a whole number of pounds, from 1 to 100,000,000";
  }
  if (!weeks || weeks % 1 !== 0 || weeks < 1 || weeks > 52) {
    return "A chalet can have 1 to 52 summer weeks";
  }
  return "";
}

function shareOf(chalet, userId) {
  const found = chalet.owners.find((owner) => String(owner.user) === String(userId));
  return found.share;
}

function giveShare(chalet, giverId, newUserId, share) {
  const giver = chalet.owners.find((owner) => String(owner.user) === giverId);
  giver.share = giver.share - share;
  chalet.owners.push({ user: newUserId, share: share });
  return chalet.owners;
}

function takeBackShare(chalet, takerId, removedId) {
  const taker = chalet.owners.find((owner) => String(owner.user) === takerId);
  taker.share = taker.share + shareOf(chalet, removedId);
  return chalet.owners.filter((owner) => String(owner.user) !== removedId);
}

export async function handleGetAll(req, res) {
  const chalets = await getAllChalets();
  const result = [];
  for (let i = 0; i < chalets.length; i++) {
    result.push(await withOwnerNames(chalets[i]));
  }
  res.json(result);
}

export async function handleGetOne(req, res) {
  const chalet = await getChaletById(req.params.id);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  res.json(await withOwnerNames(chalet));
}

export async function handleCreate(req, res) {
  const data = req.body || {};
  const problem = checkChaletData(data);
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  const me = await getUserById(req.user.id);
  if (!me || me.role !== "owner") {
    return res.status(403).json({ error: "Only owners can create a chalet" });
  }
  const chalet = await addChalet({
    name: data.name,
    area: data.area,
    pricePerWeek: Number(data.pricePerWeek),
    weeks: Number(data.weeks),
    owners: [{ user: req.user.id, share: 100 }],
  });
  res.status(201).json(await withOwnerNames(chalet));
}

export async function handleUpdate(req, res) {
  const data = req.body || {};
  const problem = checkChaletData(data);
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  const chalet = await getChaletById(req.params.id);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found. Please check the ID and try again." });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "You do not have permission to edit this chalet." });
  }
  const bookings = await getBookingsByChalet(chalet._id);
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].status === "accepted" && bookings[i].week > Number(data.weeks)) {
      return res.status(409).json({ error: `Week ${bookings[i].week} is taken, so the chalet needs at least ${bookings[i].week} weeks` });
    }
  }
  const updated = await updateChalet(req.params.id, {
    name: data.name,
    area: data.area,
    pricePerWeek: Number(data.pricePerWeek),
    weeks: Number(data.weeks),
  });
  res.json(await withOwnerNames(updated));
}

export async function handleDelete(req, res) {
  const chalet = await getChaletById(req.params.id);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "You do not have permission to edit this chalet." });
  }
  await removeBookingsByChalet(req.params.id);
  await removeExpensesByChalet(req.params.id);
  await removeChalet(req.params.id);
  res.status(204).end();
}

export async function handleAddOwner(req, res) {
  const data = req.body || {};
  const share = Number(data.share);
  if (!data.email || !share || share < 0 || share % 1 !== 0) {
    return res.status(400).json({ error: "Enter their email and a whole-number share above 0" });
  }
  const chalet = await getChaletById(req.params.id);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "You do not have permission to edit this chalet." });
  }
  const newOwner = await getUserByEmail(data.email);
  if (!newOwner) {
    return res.status(404).json({ error: "No user has this email" });
  }
  if (newOwner.role !== "owner") {
    return res.status(400).json({ error: "This user is registered as a guest, not an owner" });
  }
  if (isOwner(chalet, newOwner._id)) {
    return res.status(409).json({ error: "This user is already an owner of this chalet" });
  }
  if (share >= shareOf(chalet, req.user.id)) {
    return res.status(400).json({ error: "The share must be less than your own share" });
  }
  const owners = giveShare(chalet, req.user.id, newOwner._id, share);
  const updated = await updateChalet(req.params.id, { owners: owners });
  res.status(201).json(await withOwnerNames(updated));
}

export async function handleRemoveOwner(req, res) {
  const chalet = await getChaletById(req.params.id);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "You do not have permission to edit this chalet." });
  }
  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: "You cannot remove yourself" });
  }
  if (!isOwner(chalet, req.params.userId)) {
    return res.status(404).json({ error: "This user is not an owner of this chalet" });
  }
  if (shareOf(chalet, req.params.userId) >= shareOf(chalet, req.user.id)) {
    return res.status(403).json({ error: "You can only remove an owner with a smaller share than yours" });
  }
  const owners = takeBackShare(chalet, req.user.id, req.params.userId);
  const updated = await updateChalet(req.params.id, { owners: owners });
  const bookings = await getBookingsByChalet(chalet._id);
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].type === "family" && String(bookings[i].user) === req.params.userId) {
      await removeBooking(bookings[i]._id);
    }
  }
  res.json(await withOwnerNames(updated));
}
