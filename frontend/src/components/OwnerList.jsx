import { useState } from "react";
import { addOwner, removeOwner } from "../api/chalets.js";

function OwnerList({ chalet, user, onChange }) {
  const [email, setEmail] = useState("");
  const [share, setShare] = useState("");
  const [error, setError] = useState("");

  async function handleAdd(event) {
    event.preventDefault();
    try {
      await addOwner(chalet._id, email, Number(share));
      setEmail("");
      setShare("");
      setError("");
      await onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(userId) {
    try {
      await removeOwner(chalet._id, userId);
      await onChange();
    } catch (err) {
      alert(`Could not remove this owner: ${err.message}`);
    }
  }

  const me = chalet.owners.find((owner) => owner.user === user.id);

  return (
    <div className="page form">
      <h3>Owners and shares</h3>
      <ul className="rows">
        {chalet.owners.map((owner) => (
          <li key={owner.user}>
            <span>{owner.name}: {owner.share}%</span>
            {owner.share < me.share && <button onClick={() => handleRemove(owner.user)}>Remove</button>}
          </li>
        ))}
      </ul>
      <form onSubmit={handleAdd}>
        <h4>Add a co-owner</h4>
        {error && <p className="error">{error}</p>}
        <label htmlFor="owner-email">Their email</label>
        <input id="owner-email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="owner-share">Their share (%)</label>
        <input id="owner-share" type="number" min="1" step="1" value={share} required onChange={(e) => setShare(e.target.value)} />
        <p className="hint">Their share comes out of your own share, so you can give up to {me.share - 1}%.</p>
        <button type="submit">Add co-owner</button>
      </form>
    </div>
  );
}

export default OwnerList;
