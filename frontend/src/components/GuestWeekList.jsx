import { useState } from "react";
import { requestWeek, cancelRequest } from "../api/rentals.js";

function GuestWeekList({ chalet, bookings, user, onChange }) {
  const [busy, setBusy] = useState(false);

  async function request(week) {
    setBusy(true);
    try {
      await requestWeek(chalet._id, week);
    } catch (err) {
      alert(`Could not request it: ${err.message}`);
    }
    await onChange();
    setBusy(false);
  }

  async function cancel(bookingId) {
    setBusy(true);
    try {
      await cancelRequest(bookingId);
    } catch (err) {
      alert(`Could not cancel it: ${err.message}`);
    }
    await onChange();
    setBusy(false);
  }

  const weeks = [];
  for (let week = 1; week <= chalet.weeks; week++) {
    weeks.push(week);
  }

  return (
    <div className="page wide">
      <h3>Summer weeks</h3>
      <ul className="rows">
        {weeks.map((week) => {
          const taken = bookings.find((b) => b.week === week && b.status === "accepted");
          const mine = bookings.find((b) => b.week === week && b.status === "pending" && b.user === user.id);
          if (taken) {
            return (
              <li key={week}>
                <span>Week {week}: taken</span>
              </li>
            );
          }
          if (mine) {
            return (
              <li key={week}>
                <span>Week {week}: you requested it</span>
                <button disabled={busy} onClick={() => cancel(mine._id)}>Cancel request</button>
              </li>
            );
          }
          return (
            <li key={week}>
              <span>Week {week}: free</span>
              {user.role === "guest" && <button disabled={busy} onClick={() => request(week)}>Request this week</button>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default GuestWeekList;
