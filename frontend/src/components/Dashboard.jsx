function Dashboard({ dashboard }) {
  return (
    <div className="page wide">
      <h3>Dashboard</h3>
      <div className="stats">
        <div className="stat">
          <span>Rental income</span>
          <strong>{dashboard.rentalIncome} EGP</strong>
        </div>
        <div className="stat">
          <span>Total expenses</span>
          <strong>{dashboard.totalExpenses} EGP</strong>
        </div>
        <div className="stat">
          <span>Net profit</span>
          <strong className={dashboard.net < 0 ? "loss" : ""}>{dashboard.net} EGP</strong>
        </div>
      </div>
      <h4>Summer weeks ({dashboard.weeks.total})</h4>
      <p>
        {dashboard.weeks.family} family · {dashboard.weeks.rented} rented · {dashboard.weeks.free} free
      </p>
      <h4>Each owner's share of the net profit</h4>
      <ul className="rows">
        {dashboard.owners.map((owner) => (
          <li key={owner.user}>
            <span>{owner.name} ({owner.share}%)</span>
            <strong className={owner.amount < 0 ? "loss" : ""}>{owner.amount} EGP</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;
