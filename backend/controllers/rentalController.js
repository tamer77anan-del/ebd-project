import {
  addBooking,
  getBookingById,
  getBookingsByChalet,
  getBookingsByUser,
  getTakenWeek,
  getPendingRequest,
  updateBooking,
  removeBooking,
} from "../models/Booking.js";
import { getChaletById, isOwner } from "../models/Chalet.js";
import { getUserById } from "../models/User.js";

async function withChaletName(booking) {
  const chalet = await getChaletById(booking.chalet);
  return {
    _id: booking._id,
    chalet: booking.chalet,
    chaletName: chalet ? chalet.name : "Deleted chalet",
    week: booking.week,
    type: booking.type,
    status: booking.status,
  };
}

export async function handleGetMine(req, res) {
  const bookings = await getBookingsByUser(req.user.id);
  const result = [];
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].type === "rental") {
      result.push(await withChaletName(bookings[i]));
    }
  }
  res.json(result);
}

export async function handleRequest(req, res) {
  const data = req.body || {};
  const week = Number(data.week);
  if (!data.chalet || !week) {
    return res.status(400).json({ error: "chalet and week are required" });
  }
  const me = await getUserById(req.user.id);
  if (!me || me.role !== "guest") {
    return res.status(403).json({ error: "Only guests can request a rental" });
  }
  const chalet = await getChaletById(data.chalet);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (week % 1 !== 0 || week < 1 || week > chalet.weeks) {
    return res.status(400).json({ error: `Choose a week from 1 to ${chalet.weeks}` });
  }
  if (await getTakenWeek(chalet._id, week)) {
    return res.status(409).json({ error: "This week is already taken" });
  }
  if (await getPendingRequest(chalet._id, week, req.user.id)) {
    return res.status(409).json({ error: "You already requested this week" });
  }
  const booking = await addBooking({
    chalet: chalet._id,
    user: req.user.id,
    week: week,
    type: "rental",
    status: "pending",
  });
  res.status(201).json(await withChaletName(booking));
}

export async function handleAnswer(req, res) {
  const data = req.body || {};
  if (data.status !== "accepted" && data.status !== "rejected") {
    return res.status(400).json({ error: "status must be accepted or rejected" });
  }
  const booking = await getBookingById(req.params.id);
  if (!booking || booking.type !== "rental") {
    return res.status(404).json({ error: "Rental request not found" });
  }
  const chalet = await getChaletById(booking.chalet);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can answer" });
  }
  if (booking.status !== "pending") {
    return res.status(409).json({ error: "This request was already answered" });
  }
  if (data.status === "accepted" && booking.week > chalet.weeks) {
    return res.status(409).json({ error: "This week no longer exists" });
  }
  if (data.status === "accepted" && (await getTakenWeek(chalet._id, booking.week))) {
    return res.status(409).json({ error: "This week is already taken" });
  }
  const updated = await updateBooking(req.params.id, { status: data.status });
  if (data.status === "accepted") {
    const others = await getBookingsByChalet(chalet._id);
    for (let i = 0; i < others.length; i++) {
      if (others[i].week === booking.week && others[i].status === "pending") {
        await updateBooking(others[i]._id, { status: "rejected" });
      }
    }
  }
  res.json(await withChaletName(updated));
}

export async function handleCancel(req, res) {
  const booking = await getBookingById(req.params.id);
  if (!booking || booking.type !== "rental") {
    return res.status(404).json({ error: "Rental request not found" });
  }
  if (String(booking.user) !== req.user.id) {
    return res.status(403).json({ error: "This is not your request" });
  }
  await removeBooking(req.params.id);
  res.status(204).end();
}
