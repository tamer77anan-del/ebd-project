import { Link } from "react-router";

function ChaletCard({ chalet }) {
  return (
    <div className="card">
      <h3>
        <Link to={`/chalets/${chalet._id}`}>{chalet.name}</Link>
      </h3>
      <p>{chalet.area}</p>
      <p>{chalet.pricePerWeek} EGP per week · {chalet.weeks} summer weeks</p>
      <ul>
        {chalet.owners.map((owner) => (
          <li key={owner.user}>{owner.name}: {owner.share}%</li>
        ))}
      </ul>
    </div>
  );
}

export default ChaletCard;
