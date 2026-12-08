
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <nav className="navbar">
      <h2>SwiftParcel</h2>

      <div>
        {token ? (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>

            {role === "agent" && (
              <Link to="/agent">Agent Panel</Link>
            )}

            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
