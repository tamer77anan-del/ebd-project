import { useState } from "react";

function ChaletForm({ chalet, title, buttonText, onSave }) {
  const [name, setName] = useState(chalet ? chalet.name : "");
  const [area, setArea] = useState(chalet ? chalet.area : "");
  const [price, setPrice] = useState(chalet ? chalet.pricePerWeek : "");
  const [weeks, setWeeks] = useState(chalet ? chalet.weeks : "");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await onSave({ name: name, area: area, pricePerWeek: Number(price), weeks: Number(weeks) });
      setError("");
      if (!chalet) {
        setName("");
        setArea("");
        setPrice("");
        setWeeks("");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="page form" onSubmit={handleSubmit}>
      <h3>{title}</h3>
      {error && <p className="error">{error}</p>}
      <label htmlFor="chalet-name">Name</label>
      <input id="chalet-name" value={name} required onChange={(e) => setName(e.target.value)} />
      <label htmlFor="chalet-area">Area</label>
      <input id="chalet-area" value={area} required placeholder="e.g. Sahel, Marassi" onChange={(e) => setArea(e.target.value)} />
      <label htmlFor="chalet-price">Price per week (EGP)</label>
      <input id="chalet-price" type="number" min="1" step="1" value={price} required onChange={(e) => setPrice(e.target.value)} />
      <label htmlFor="chalet-weeks">Number of summer weeks</label>
      <input id="chalet-weeks" type="number" min="1" max="52" step="1" value={weeks} required onChange={(e) => setWeeks(e.target.value)} />
      <button type="submit">{buttonText}</button>
    </form>
  );
}

export default ChaletForm;
