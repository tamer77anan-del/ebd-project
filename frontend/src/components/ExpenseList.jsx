import { useState } from "react";
import { addExpense, updateExpense, removeExpense } from "../api/expenses.js";
import ExpenseForm from "./ExpenseForm.jsx";

function ExpenseList({ chaletId, expenses, onChange }) {
  const [editingId, setEditingId] = useState("");

  async function add(data) {
    await addExpense({ ...data, chalet: chaletId });
    await onChange();
  }

  async function save(id, data) {
    await updateExpense(id, data);
    setEditingId("");
    await onChange();
  }

  async function remove(id) {
    if (!confirm("Delete this expense?")) return;
    try {
      await removeExpense(id);
      await onChange();
    } catch (err) {
      alert(`Could not delete it: ${err.message}`);
    }
  }

  return (
    <div className="page wide">
      <h3>Expenses</h3>
      {expenses.length === 0 && <p>No expenses yet.</p>}
      <ul className="rows">
        {expenses.map((expense) => {
          if (expense._id === editingId) {
            return (
              <li key={expense._id}>
                <ExpenseForm
                  expense={expense}
                  buttonText="Save"
                  onSave={(data) => save(expense._id, data)}
                  onCancel={() => setEditingId("")}
                />
              </li>
            );
          }
          return (
            <li key={expense._id}>
              <span>{expense.title} ({expense.type}): {expense.amount} EGP</span>
              <span>
                <button onClick={() => setEditingId(expense._id)}>Edit</button>{" "}
                <button onClick={() => remove(expense._id)}>Delete</button>
              </span>
            </li>
          );
        })}
      </ul>
      <h4>Add an expense</h4>
      <ExpenseForm buttonText="Add expense" onSave={add} />
    </div>
  );
}

export default ExpenseList;
