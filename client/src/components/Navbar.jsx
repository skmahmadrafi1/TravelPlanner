import { Link, useNavigate } from 'react-router-dom';
import { Compass, User, Moon, Sun, Search, LayoutDashboard } from 'lucide-react';

const Navbar = ({ darkMode, setDarkMode }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.25rem' }}>
          <Compass className="text-accent" />
          <span>TravelPlanner</span>
        </Link>
        <div className="nav-links">
          <Link to="/search" className="nav-link"><Search size={20} /> Destinations</Link>
          {token ? (
            <>
              <Link to="/dashboard" className="nav-link"><LayoutDashboard size={20} /> Dashboard</Link>
              <Link to="/profile" className="nav-link"><User size={20} /> Profile</Link>
              <button onClick={handleLogout} className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Logout</button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary">Sign In</Link>
          )}
          <button 
            onClick={() => setDarkMode(!darkMode)}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: '0.5rem' }}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
