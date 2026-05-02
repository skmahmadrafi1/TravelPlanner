import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Globe, DollarSign, Settings, Save } from 'lucide-react';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');

    fetch('http://localhost:5000/api/users/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setUser(data.user);
          setFormData({
            name: data.user.name,
            phone: data.user.phone || '',
            bio: data.user.bio || '',
            location: data.user.location || '',
            travelStyle: data.user.preferences.travelStyle,
            budget: data.user.preferences.budget,
            language: data.user.preferences.language
          });
        }
        setLoading(false);
      });
  }, [navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch('http://localhost:5000/api/users/me', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          bio: formData.bio,
          location: formData.location,
          preferences: {
            ...user.preferences,
            travelStyle: formData.travelStyle,
            budget: formData.budget,
            language: formData.language
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        setMessage({ text: 'Profile updated successfully!', type: 'success' });
      } else {
        setMessage({ text: data.message, type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Failed to update profile.', type: 'error' });
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading profile...</div>;

  return (
    <div className="container" style={{ padding: '2rem 0', display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
      {/* Sidebar Info */}
      <div className="card" style={{ width: '300px', padding: '2rem', textAlign: 'center' }}>
        <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', margin: '0 auto 1.5rem', fontWeight: 600 }}>
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h2 style={{ marginBottom: '0.5rem' }}>{user.name}</h2>
        <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Mail size={16} /> {user.email}
        </p>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Member since {new Date(user.createdAt).getFullYear()}
        </p>
        
        <div style={{ textAlign: 'left', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Wishlist ({user.wishlist?.length || 0})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {user.wishlist?.slice(0, 3).map(dest => (
              <div key={dest._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <img src={dest.images[0]} style={{ width: '30px', height: '30px', borderRadius: '4px', objectFit: 'cover' }} alt="" />
                {dest.name}
              </div>
            ))}
            {user.wishlist?.length > 3 && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginLeft: '38px' }}>+{user.wishlist.length - 3} more</span>}
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <div className="card" style={{ flex: 1, padding: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <Settings size={24} /> Profile Settings
        </h2>
        
        {message.text && (
          <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '0.5rem', background: message.type === 'success' ? 'var(--success)' : 'var(--danger)', color: 'white' }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Full Name</label>
            <input type="text" className="search-input" style={{ width: '100%' }} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone Number</label>
            <input type="tel" className="search-input" style={{ width: '100%' }} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Bio</label>
            <textarea className="search-input" style={{ width: '100%', minHeight: '100px', resize: 'vertical' }} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} placeholder="Tell us about your travel experiences..."></textarea>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Location</label>
            <input type="text" className="search-input" style={{ width: '100%' }} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City, Country" />
          </div>
          
          <h3 style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Globe size={20} /> Travel Preferences
          </h3>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Travel Style</label>
            <select className="search-input" style={{ width: '100%' }} value={formData.travelStyle} onChange={e => setFormData({...formData, travelStyle: e.target.value})}>
              <option value="adventure">Adventure</option>
              <option value="cultural">Cultural</option>
              <option value="relaxation">Relaxation</option>
              <option value="beach">Beach</option>
              <option value="wildlife">Wildlife</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Budget Tier</label>
            <select className="search-input" style={{ width: '100%' }} value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})}>
              <option value="budget">Budget-friendly</option>
              <option value="mid-range">Mid-range</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>
          
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Save size={20} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
