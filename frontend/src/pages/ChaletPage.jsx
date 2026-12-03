import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getChalet, updateChalet, removeChalet } from "../api/chalets.js";
import { isOwner } from "../isOwner.js";
import ChaletForm from "../components/ChaletForm.jsx";
import OwnerList from "../components/OwnerList.jsx";
import { getChaletBookings } from "../api/bookings.js";
import WeekList from "../components/WeekList.jsx";
import GuestWeekList from "../components/GuestWeekList.jsx";
import RequestList from "../components/RequestList.jsx";
import { getChaletExpenses, getDashboard } from "../api/expenses.js";
import ExpenseList from "../components/ExpenseList.jsx";
import Dashboard from "../components/Dashboard.jsx";

function ChaletPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chalet, setChalet] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  async function loadPage() {
    try {
      const data = await getChalet(id);
      const list = await getChaletBookings(id);
      if (isOwner(data, user)) {
        setExpenses(await getChaletExpenses(id));
        setDashboard(await getDashboard(id));
      }
      setBookings(list);
      setChalet(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadPage();
  }, [id]);

  async function saveChalet(data) {
    await updateChalet(id, data);
    await loadPage();
  }

  async function deleteChalet() {
    if (!confirm("Delete this chalet?")) return;
    try {
      await removeChalet(id);
      navigate("/chalets");
    } catch (err) {
      alert(`Could not delete it: ${err.message}`);
    }
  }

  if (error) return <p className="page error">{error}</p>;
  if (!chalet) return <p className="page">Loading...</p>;

  const mine = isOwner(chalet, user);

  return (
    <div>
      <div className="page wide">
        <h2>{chalet.name}</h2>
        <p>{chalet.area}</p>
        <p>{chalet.pricePerWeek} EGP per week · {chalet.weeks} summer weeks</p>
        <Link to="/chalets">Back to all chalets</Link>
      </div>
      {mine && <RequestList bookings={bookings} onChange={loadPage} />}
      {mine && <WeekList chalet={chalet} bookings={bookings} user={user} onChange={loadPage} />}
      {mine && dashboard && <Dashboard dashboard={dashboard} />}
      {mine && <ExpenseList chaletId={chalet._id} expenses={expenses} onChange={loadPage} />}
      {!mine && <GuestWeekList chalet={chalet} bookings={bookings} user={user} onChange={loadPage} />}
      {mine && <OwnerList chalet={chalet} user={user} onChange={loadPage} />}
      {mine && <ChaletForm chalet={chalet} title="Edit this chalet" buttonText="Save changes" onSave={saveChalet} />}
      {mine && (
        <div className="page">
          <button className="danger" onClick={deleteChalet}>Delete this chalet</button>
        </div>
      )}
    </div>
  );
}

export default ChaletPage;
