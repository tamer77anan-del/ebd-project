import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getMyRequests, cancelRequest } from "../api/rentals.js";

function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function loadRequests() {
    getMyRequests()
      .then((data) => setRequests(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function cancel(id) {
    try {
      await cancelRequest(id);
      setRequests(requests.filter((r) => r._id !== id));
    } catch (err) {
      alert(`Could not cancel it: ${err.message}`);
    }
  }

  if (loading) return <p className="page">Loading...</p>;
  if (error) return <p className="page error">{error}</p>;

  return (
    <div className="page wide">
      <h2>My requests</h2>
      {requests.length === 0 && <p>You have not requested any week yet.</p>}
      <ul className="rows">
        {requests.map((request) => (
          <li key={request._id}>
            <span>
              <Link to={`/chalets/${request.chalet}`}>{request.chaletName}</Link>, week {request.week}:{" "}
              <strong className={`status ${request.status}`}>{request.status}</strong>
            </span>
            <button onClick={() => cancel(request._id)}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MyRequestsPage;
