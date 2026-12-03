import {
  addBooking,
  getBookingById,
  getBookingsByChalet,
  getTakenWeek,
  updateBooking,
  removeBooking,
} from "../models/Booking.js";
import { getChaletById, isOwner } from "../models/Chalet.js";
import { getUserById } from "../models/User.js";

async function withName(booking) {
  const user = await getUserById(booking.user);
  return {
    _id: booking._id,
    chalet: booking.chalet,
    user: booking.user,
    userName: user ? user.name : "Unknown",
    week: booking.week,
    type: booking.type,
    status: booking.status,
  };
}

export async function handleGetForChalet(req, res) {
  const chalet = await getChaletById(req.params.chaletId);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  const mine = isOwner(chalet, req.user.id);
  const bookings = await getBookingsByChalet(chalet._id);
  const result = [];
  for (let i = 0; i < bookings.length; i++) {
    const booking = await withName(bookings[i]);
    if (!mine && String(booking.user) !== req.user.id) {
      booking.userName = "";
    }
    result.push(booking);
  }
  res.json(result);
}

export async function handleBookFamily(req, res) {
  const data = req.body || {};
  const week = Number(data.week);
  if (!data.chalet || !week) {
    return res.status(400).json({ error: "chalet and week are required" });
  }
  const chalet = await getChaletById(data.chalet);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can book a family week" });
  }
  if (week % 1 !== 0 || week < 1 || week > chalet.weeks) {
    return res.status(400).json({ error: `Choose a week from 1 to ${chalet.weeks}` });
  }
  if (await getTakenWeek(chalet._id, week)) {
    return res.status(409).json({ error: "This week is already taken" });
  }
  const booking = await addBooking({
    chalet: chalet._id,
    user: req.user.id,
    week: week,
    type: "family",
    status: "accepted",
  });
  const others = await getBookingsByChalet(chalet._id);
  for (let i = 0; i < others.length; i++) {
    if (others[i].week === week && others[i].status === "pending") {
      await updateBooking(others[i]._id, { status: "rejected" });
    }
  }
  res.status(201).json(await withName(booking));
}

export async function handleCancelFamily(req, res) {
  const booking = await getBookingById(req.params.id);
  if (!booking || booking.type !== "family") {
    return res.status(404).json({ error: "Family booking not found" });
  }
  if (String(booking.user) !== req.user.id) {
    return res.status(403).json({ error: "This is not your booking" });
  }
  await removeBooking(req.params.id);
  res.status(204).end();
}
