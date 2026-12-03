import { useState } from "react";
import { answerRequest } from "../api/rentals.js";

function RequestList({ bookings, onChange }) {
  const [busy, setBusy] = useState(false);

  async function answer(id, status) {
    setBusy(true);
    try {
      await answerRequest(id, status);
    } catch (err) {
      alert(`Could not answer it: ${err.message}`);
    }
    await onChange();
    setBusy(false);
  }

  const requests = bookings.filter((b) => b.type === "rental" && b.status === "pending");

  return (
    <div className="page wide">
      <h3>Rental requests ({requests.length})</h3>
      {requests.length === 0 && <p>No requests waiting.</p>}
      <ul className="rows">
        {requests.map((request) => (
          <li key={request._id}>
            <span>Week {request.week}: {request.userName}</span>
            <span>
              <button disabled={busy} onClick={() => answer(request._id, "accepted")}>Accept</button>{" "}
              <button disabled={busy} onClick={() => answer(request._id, "rejected")}>Reject</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RequestList;
