import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Compass, Map, Wallet, Bell, Plane } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userData || !token) {
      navigate('/auth');
      return;
    }
    
    setUser(JSON.parse(userData));
    
    // Fetch user's trips
    fetch('http://localhost:5000/api/trips', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTrips(data.trips);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [navigate]);

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading dashboard...</div>;

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem' }}>Welcome back, {user?.name.split(' ')[0]}! 👋</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Ready for your next adventure?</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/search')} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Compass size={20} /> Explore Destinations
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--accent-primary)', color: 'white', padding: '1rem', borderRadius: '50%' }}>
            <Map size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem' }}>{trips.length}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Trips Planned</p>
          </div>
        </div>
        
        <div className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--success)', color: 'white', padding: '1rem', borderRadius: '50%' }}>
            <Plane size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem' }}>{trips.filter(t => t.status === 'upcoming').length}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Upcoming Trips</p>
          </div>
        </div>

        <div className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--warning)', color: 'white', padding: '1rem', borderRadius: '50%' }}>
            <Wallet size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem' }}>Budgeting</h3>
            <Link to="/budget" style={{ color: 'var(--accent-primary)', fontSize: '0.875rem', fontWeight: 600 }}>Manage Expenses</Link>
          </div>
        </div>
      </div>

      <section>
        <h2 style={{ marginBottom: '1.5rem' }}>Your Trips</h2>
        {trips.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <Compass size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>No trips planned yet</h3>
            <p style={{ marginBottom: '1.5rem' }}>Start exploring to build your first itinerary!</p>
            <button className="btn-primary" onClick={() => navigate('/search')}>Find Destinations</button>
          </div>
        ) : (
          <div className="grid-3" style={{ padding: 0 }}>
            {trips.map(trip => (
              <div key={trip._id} className="card dest-card" onClick={() => navigate(`/itinerary/${trip._id}`)} style={{ cursor: 'pointer' }}>
                <img src={trip.destination?.images[0] || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1000'} alt={trip.title} />
                <div className="dest-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h3 className="dest-title">{trip.title}</h3>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '1rem',
                      backgroundColor: trip.status === 'upcoming' ? 'var(--success)' : 'var(--text-secondary)',
                      color: 'white',
                      textTransform: 'capitalize'
                    }}>
                      {trip.status}
                    </span>
                  </div>
                  <div className="dest-meta">
                    <span>{trip.numberOfDays} Days • {trip.travelers} Travelers</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
