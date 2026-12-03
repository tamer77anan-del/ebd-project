import { useState } from "react";
import { bookFamilyWeek, cancelFamilyWeek } from "../api/bookings.js";

function WeekList({ chalet, bookings, user, onChange }) {
  const [busy, setBusy] = useState(false);

  async function book(week) {
    setBusy(true);
    try {
      await bookFamilyWeek(chalet._id, week);
    } catch (err) {
      alert(`Could not book it: ${err.message}`);
    }
    await onChange();
    setBusy(false);
  }

  async function cancel(bookingId) {
    setBusy(true);
    try {
      await cancelFamilyWeek(bookingId);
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
          if (!taken) {
            const asked = bookings.filter((b) => b.week === week && b.status === "pending").length;
            return (
              <li key={week}>
                <span>
                  Week {week}: free
                  {asked > 0 && ` · ${asked} guest request(s)`}
                </span>
                <button disabled={busy} onClick={() => book(week)}>Book for my family</button>
              </li>
            );
          }
          if (taken.type === "family") {
            return (
              <li key={week}>
                <span>Week {week}: family of {taken.userName}</span>
                {taken.user === user.id && <button disabled={busy} onClick={() => cancel(taken._id)}>Cancel</button>}
              </li>
            );
          }
          return (
            <li key={week}>
              <span>Week {week}: rented to {taken.userName}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default WeekList;
