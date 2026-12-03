import {
  addExpense,
  getExpenseById,
  getExpensesByChalet,
  updateExpense,
  removeExpense,
} from "../models/Expense.js";
import { getChaletById, isOwner } from "../models/Chalet.js";
import { getBookingsByChalet } from "../models/Booking.js";
import { getUserById } from "../models/User.js";

const expenseTypes = ["maintenance", "utilities", "compound fees and fines", "real-estate tax", "other"];

function isExpenseType(type) {
  const found = expenseTypes.find((expenseType) => expenseType === type);
  if (!found) return false;
  return true;
}

function checkExpenseData(data) {
  if (!data.title || !data.type || !data.amount) {
    return "Title, type and an amount above 0 are required";
  }
  if (!isExpenseType(data.type)) {
    return "type must be one of: maintenance, utilities, compound fees and fines, real-estate tax, other";
  }
  const amount = Number(data.amount);
  if (!amount || amount < 0 || amount % 1 !== 0 || amount > 100000000) {
    return "The amount must be a whole number of pounds, from 1 to 100,000,000";
  }
  return "";
}

function countWeeks(bookings, type) {
  let count = 0;
  for (let i = 0; i < bookings.length; i++) {
    if (bookings[i].type === type && bookings[i].status === "accepted") {
      count = count + 1;
    }
  }
  return count;
}

function totalOf(expenses) {
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    total = total + expenses[i].amount;
  }
  return total;
}

async function ownerShares(chalet, net) {
  const shares = [];
  for (let i = 0; i < chalet.owners.length; i++) {
    const owner = chalet.owners[i];
    const user = await getUserById(owner.user);
    shares.push({
      user: owner.user,
      name: user ? user.name : "Unknown",
      share: owner.share,
      amount: (net * owner.share) / 100,
    });
  }
  return shares;
}

export async function handleGetForChalet(req, res) {
  const chalet = await getChaletById(req.params.chaletId);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can see its expenses" });
  }
  res.json(await getExpensesByChalet(chalet._id));
}

export async function handleCreate(req, res) {
  const data = req.body || {};
  const problem = checkExpenseData(data);
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  if (!data.chalet) {
    return res.status(400).json({ error: "chalet is required" });
  }
  const chalet = await getChaletById(data.chalet);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can add an expense" });
  }
  const expense = await addExpense({
    chalet: chalet._id,
    title: data.title,
    type: data.type,
    amount: Number(data.amount),
  });
  res.status(201).json(expense);
}

export async function handleUpdate(req, res) {
  const data = req.body || {};
  const problem = checkExpenseData(data);
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  const expense = await getExpenseById(req.params.id);
  if (!expense) {
    return res.status(404).json({ error: "Expense not found" });
  }
  const chalet = await getChaletById(expense.chalet);
  if (!chalet || !isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can edit its expenses" });
  }
  const updated = await updateExpense(req.params.id, {
    title: data.title,
    type: data.type,
    amount: Number(data.amount),
  });
  res.json(updated);
}

export async function handleDelete(req, res) {
  const expense = await getExpenseById(req.params.id);
  if (!expense) {
    return res.status(404).json({ error: "Expense not found" });
  }
  const chalet = await getChaletById(expense.chalet);
  if (!chalet || !isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can delete its expenses" });
  }
  await removeExpense(req.params.id);
  res.status(204).end();
}

export async function handleDashboard(req, res) {
  const chalet = await getChaletById(req.params.chaletId);
  if (!chalet) {
    return res.status(404).json({ error: "Chalet not found" });
  }
  if (!isOwner(chalet, req.user.id)) {
    return res.status(403).json({ error: "Only owners of this chalet can see its dashboard" });
  }
  const bookings = await getBookingsByChalet(chalet._id);
  const expenses = await getExpensesByChalet(chalet._id);
  const familyWeeks = countWeeks(bookings, "family");
  const rentedWeeks = countWeeks(bookings, "rental");
  const rentalIncome = rentedWeeks * chalet.pricePerWeek;
  const totalExpenses = totalOf(expenses);
  const net = rentalIncome - totalExpenses;
  res.json({
    rentalIncome: rentalIncome,
    totalExpenses: totalExpenses,
    net: net,
    weeks: {
      total: chalet.weeks,
      family: familyWeeks,
      rented: rentedWeeks,
      free: chalet.weeks - familyWeeks - rentedWeeks,
    },
    owners: await ownerShares(chalet, net),
  });
}
