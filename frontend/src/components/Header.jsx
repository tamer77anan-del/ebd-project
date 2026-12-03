import { Link } from "react-router";

function Header({ user, onLogOut }) {
  return (
    <header className="header">
      <h1 id="project-name">Shalehna</h1>
      <p>Your family chalet, shared</p>
      <nav>
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/chalets">{user.role === "owner" ? "My chalets" : "Find a chalet"}</Link>
            {user.role === "guest" && <Link to="/my-requests">My requests</Link>}
            <span>Hi, {user.name}</span>
            <button onClick={onLogOut}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
