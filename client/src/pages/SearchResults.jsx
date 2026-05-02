import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, MapPin, Star, Heart } from 'lucide-react';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'rating';

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:5000/api/destinations?q=${q}&category=${category}&sort=${sort}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setDestinations(data.destinations);
        setLoading(false);
      })
      .catch(() => setLoading(false));
      
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/api/wishlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) setWishlist(data.wishlist.map(w => typeof w === 'object' ? w._id : w));
      });
    }
  }, [q, category, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setSearchParams({ 
      q: formData.get('q'),
      category: formData.get('category'),
      sort: formData.get('sort')
    });
  };

  const toggleWishlist = async (e, destId) => {
    e.stopPropagation();
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');
    
    try {
      const res = await fetch(`http://localhost:5000/api/wishlist/${destId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setWishlist(data.wishlist);
    } catch (err) {
      console.error(err);
    }
  };

  const createTrip = async (destId) => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');
    
    try {
      const res = await fetch('http://localhost:5000/api/trips', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: `Trip to ${destinations.find(d => d._id === destId).name}`,
          destinationId: destId,
          numberOfDays: 3,
          travelers: 2
        })
      });
      const data = await res.json();
      if (data.success) navigate(`/itinerary/${data.trip._id}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Sidebar Filters */}
        <aside className="card" style={{ width: '300px', padding: '1.5rem', position: 'sticky', top: '5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Filter size={20} /> Filters
          </h3>
          <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Destination</label>
              <input type="text" name="q" defaultValue={q} className="search-input" style={{ width: '100%' }} placeholder="Search..." />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Category</label>
              <select name="category" defaultValue={category} className="search-input" style={{ width: '100%' }}>
                <option value="">All Categories</option>
                <option value="beach">Beach</option>
                <option value="cultural">Cultural</option>
                <option value="adventure">Adventure</option>
                <option value="romantic">Romantic</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Sort By</label>
              <select name="sort" defaultValue={sort} className="search-input" style={{ width: '100%' }}>
                <option value="rating">Top Rated</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <button type="submit" className="btn-primary">Apply Filters</button>
          </form>
        </aside>

        {/* Results */}
        <div style={{ flex: 1 }}>
          <h2 style={{ marginBottom: '1.5rem' }}>
            {loading ? 'Searching...' : `Found ${destinations.length} destinations`}
          </h2>
          
          {loading ? null : destinations.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
              <p>No destinations found matching your criteria.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {destinations.map(dest => (
                <div key={dest._id} className="card" style={{ display: 'flex', overflow: 'hidden' }}>
                  <img src={dest.images[0]} alt={dest.name} style={{ width: '300px', objectFit: 'cover' }} />
                  <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{dest.name}</h3>
                        <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <MapPin size={16} /> {dest.country}
                        </p>
                      </div>
                      <button 
                        onClick={(e) => toggleWishlist(e, dest._id)}
                        style={{ background: 'none', border: 'none', color: wishlist.includes(dest._id) ? 'var(--danger)' : 'var(--text-secondary)' }}
                      >
                        <Heart size={24} fill={wishlist.includes(dest._id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)', flex: 1 }}>{dest.description}</p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)', fontWeight: 600 }}>
                          <Star size={16} fill="currentColor" /> {dest.rating} ({dest.reviewCount})
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          ${dest.pricePerDay} <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: '0.875rem' }}>/ day</span>
                        </div>
                      </div>
                      <button className="btn-primary" onClick={() => createTrip(dest._id)}>Plan Trip</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
