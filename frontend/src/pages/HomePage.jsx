import { Link } from "react-router";

function HomePage({ user }) {
  if (!user) {
    return (
      <div className="page">
        <h2>Welcome to Shalehna</h2>
        <p>Share your chalet's summer weeks with your family, and rent the free weeks to guests.</p>
        <p>
          <Link to="/login">Log in</Link> or <Link to="/register">register</Link> to start.
        </p>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Welcome, {user.name}</h2>
      <p>You are logged in as {user.role === "owner" ? "a chalet owner" : "a guest"}.</p>
      <p>
        <Link to="/chalets">{user.role === "owner" ? "Go to my chalets" : "Find a chalet"}</Link>
      </p>
    </div>
  );
}

export default HomePage;
