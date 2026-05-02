import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Star } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/destinations/trending')
      .then(res => res.json())
      .then(data => {
        if (data.success) setTrending(data.destinations);
      })
      .catch(err => console.error(err));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div>
      <section className="hero">
        <img 
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2000&auto=format&fit=crop" 
          alt="Travel background" 
          className="hero-bg" 
        />
        <div className="hero-content container">
          <h1>Discover Your Next Great Adventure</h1>
          <p>Plan, book, and experience the world's most beautiful destinations.</p>
          
          <form className="search-widget" onSubmit={handleSearch}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', borderRight: '1px solid var(--border-color)', paddingRight: '1rem' }}>
              <MapPin className="text-secondary" style={{ marginRight: '0.5rem' }} />
              <input 
                type="text" 
                placeholder="Where do you want to go?" 
                className="search-input" 
                style={{ border: 'none', background: 'transparent' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Search size={20} /> Search
            </button>
          </form>
        </div>
      </section>

      <section className="container" style={{ padding: '4rem 0' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Trending Destinations</h2>
        <div className="grid-3">
          {trending.map(dest => (
            <div key={dest._id} className="card dest-card" onClick={() => navigate(`/search?q=${dest.name}`)} style={{ cursor: 'pointer' }}>
              <img src={dest.images[0]} alt={dest.name} />
              <div className="dest-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h3 className="dest-title">{dest.name}, {dest.country}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)', fontWeight: 600 }}>
                    <Star size={16} fill="currentColor" /> {dest.rating}
                  </div>
                </div>
                <div className="dest-meta">
                  <span>${dest.pricePerDay} / day</span>
                  <span style={{ textTransform: 'capitalize' }}>{dest.category[0]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
