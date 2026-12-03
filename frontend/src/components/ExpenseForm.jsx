import { useState } from "react";

const expenseTypes = ["maintenance", "utilities", "compound fees and fines", "real-estate tax", "other"];

function ExpenseForm({ expense, buttonText, onSave, onCancel }) {
  const [title, setTitle] = useState(expense ? expense.title : "");
  const [type, setType] = useState(expense ? expense.type : "maintenance");
  const [amount, setAmount] = useState(expense ? expense.amount : "");
  const [error, setError] = useState("");
  const prefix = expense ? `edit-${expense._id}` : "new";

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await onSave({ title: title, type: type, amount: Number(amount) });
      setError("");
      if (!expense) {
        setTitle("");
        setType("maintenance");
        setAmount("");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}
      <label htmlFor={`${prefix}-title`}>Title</label>
      <input id={`${prefix}-title`} value={title} required placeholder="e.g. Pool cleaning" onChange={(e) => setTitle(e.target.value)} />
      <label htmlFor={`${prefix}-type`}>Type</label>
      <select id={`${prefix}-type`} value={type} onChange={(e) => setType(e.target.value)}>
        {expenseTypes.map((expenseType) => (
          <option key={expenseType} value={expenseType}>{expenseType}</option>
        ))}
      </select>
      <label htmlFor={`${prefix}-amount`}>Amount (EGP)</label>
      <input id={`${prefix}-amount`} type="number" min="1" step="1" value={amount} required onChange={(e) => setAmount(e.target.value)} />
      <button type="submit">{buttonText}</button>{" "}
      {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}

export default ExpenseForm;
