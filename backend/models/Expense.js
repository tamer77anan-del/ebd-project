import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  chalet: { type: mongoose.Schema.Types.ObjectId, ref: "Chalet", required: true },
  title: { type: String, required: true },
  type: { type: String, required: true },
  amount: { type: Number, required: true },
});

const Expense = mongoose.model("Expense", expenseSchema);

export async function addExpense(data) {
  return Expense.create(data);
}

export async function getExpenseById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Expense.findById(id);
}

export async function getExpensesByChalet(chaletId) {
  if (!mongoose.isValidObjectId(chaletId)) return [];
  return Expense.find({ chalet: chaletId });
}

export async function updateExpense(id, data) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Expense.findByIdAndUpdate(id, data, {
    returnDocument: "after",
  });
}

export async function removeExpense(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Expense.findByIdAndDelete(id);
}

export async function removeExpensesByChalet(chaletId) {
  return Expense.deleteMany({ chalet: chaletId });
}
