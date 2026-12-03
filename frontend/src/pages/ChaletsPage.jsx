import { useEffect, useState } from "react";
import { getChalets, createChalet } from "../api/chalets.js";
import { isOwner } from "../isOwner.js";
import ChaletCard from "../components/ChaletCard.jsx";
import ChaletForm from "../components/ChaletForm.jsx";

function ChaletsPage({ user }) {
  const [chalets, setChalets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getChalets()
      .then((data) => setChalets(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function addChalet(chalet) {
    const saved = await createChalet(chalet);
    setChalets([...chalets, saved]);
  }

  if (loading) return <p className="page">Loading...</p>;
  if (error) return <p className="page error">{error}</p>;

  if (user.role !== "owner") {
    return (
      <div>
        <h2>Find a chalet</h2>
        {chalets.length === 0 && <p className="page">No chalets yet.</p>}
        <div className="cards">
          {chalets.map((chalet) => (
            <ChaletCard key={chalet._id} chalet={chalet} />
          ))}
        </div>
      </div>
    );
  }

  const mine = chalets.filter((chalet) => isOwner(chalet, user));

  return (
    <div>
      <h2>My chalets</h2>
      {mine.length === 0 && <p className="page">You have no chalets yet. Add your first one below.</p>}
      <div className="cards">
        {mine.map((chalet) => (
          <ChaletCard key={chalet._id} chalet={chalet} />
        ))}
      </div>
      <ChaletForm title="Add a chalet" buttonText="Add chalet" onSave={addChalet} />
    </div>
  );
}

export default ChaletsPage;
