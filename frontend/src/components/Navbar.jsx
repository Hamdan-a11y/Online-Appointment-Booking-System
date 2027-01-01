import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success px-4">
      <Link className="navbar-brand fw-bold" to="/">Clinic Care</Link>
      <div className="ms-auto d-flex gap-3 align-items-center">
        <Link className="nav-link text-white" to="/">Home</Link>
        {user ? (
          <>
            <Link className="nav-link text-white" to="/book">Book Appointment</Link>
            <Link className="nav-link text-white" to="/appointments">My Appointments</Link>
            {(user.role === 'admin' || user.role === 'provider') && (
              <Link className="nav-link text-white" to="/schedule">Schedule</Link>
            )}
            {user.role === 'admin' && (
              <Link className="nav-link text-white" to="/admin">Admin</Link>
            )}
            <span className="text-light small">Hi, {user.name}</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="nav-link text-white" to="/login">Login</Link>
            <Link className="nav-link text-white" to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}