import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";


export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="flex justify-between items-center px-6 py-4 bg-black/80 backdrop-blur-md text-white shadow-lg">
      <Link to="/" className="text-xl font-bold tracking-wide">
        Light Pollution
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link
              to="/dashboard"
              className="hover:text-green-400 transition"
            >
              Dashboard
            </Link>

            <Link
              to="/add-report"
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-500 transition"
            >
              + Add Report
            </Link>

            <button
              onClick={logout}
              className="bg-red-500 px-3 py-2 rounded-lg hover:bg-red-400 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="hover:text-green-400 transition"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-500 transition"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
