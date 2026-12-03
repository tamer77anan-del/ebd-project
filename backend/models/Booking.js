import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  chalet: { type: mongoose.Schema.Types.ObjectId, ref: "Chalet", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  week: { type: Number, required: true },
  type: { type: String, required: true },
  status: { type: String, default: "pending" },
});

const Booking = mongoose.model("Booking", bookingSchema);

export async function addBooking(data) {
  return Booking.create(data);
}

export async function getBookingById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Booking.findById(id);
}

export async function getBookingsByChalet(chaletId) {
  if (!mongoose.isValidObjectId(chaletId)) return [];
  return Booking.find({ chalet: chaletId });
}

export async function getBookingsByUser(userId) {
  return Booking.find({ user: userId });
}

export async function getTakenWeek(chaletId, week) {
  return Booking.findOne({ chalet: chaletId, week: week, status: "accepted" });
}

export async function getPendingRequest(chaletId, week, userId) {
  return Booking.findOne({ chalet: chaletId, week: week, user: userId, status: "pending" });
}

export async function updateBooking(id, data) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Booking.findByIdAndUpdate(id, data, {
    returnDocument: "after",
  });
}

export async function removeBooking(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Booking.findByIdAndDelete(id);
}

export async function removeBookingsByChalet(chaletId) {
  return Booking.deleteMany({ chalet: chaletId });
}
