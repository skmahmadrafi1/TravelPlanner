import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Plus, Trash2, Clock, MapPin, DollarSign } from 'lucide-react';

const ItineraryPlanner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newActivity, setNewActivity] = useState({ title: '', time: '09:00', duration: 2, type: 'sightseeing', location: '', cost: 0 });
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');

    fetch(`http://localhost:5000/api/trips/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) setTrip(data.trip);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id, navigate]);

  const addActivity = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/trips/${id}/activity`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ dayNumber: activeDay, activity: newActivity })
      });
      const data = await res.json();
      if (data.success) {
        setTrip(data.trip);
        setNewActivity({ title: '', time: '09:00', duration: 2, type: 'sightseeing', location: '', cost: 0 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateTripStatus = async (status) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`http://localhost:5000/api/trips/${id}`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) setTrip(data.trip);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading itinerary...</div>;
  if (!trip) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Trip not found</div>;

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <header className="card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>{trip.title}</h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={16} /> {trip.destination?.name}, {trip.destination?.country}
            <span style={{ margin: '0 0.5rem' }}>•</span>
            <Calendar size={16} /> {trip.numberOfDays} Days
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-primary" onClick={() => updateTripStatus('upcoming')} disabled={trip.status === 'upcoming'} style={{ backgroundColor: trip.status === 'upcoming' ? 'var(--success)' : '' }}>
            {trip.status === 'upcoming' ? 'Status: Upcoming' : 'Mark as Upcoming'}
          </button>
          <button className="btn-primary" onClick={() => navigate('/booking')} style={{ backgroundColor: 'var(--warning)' }}>Book Hotels/Flights</button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Days Sidebar */}
        <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {trip.days.map(day => (
            <button 
              key={day._id || day.dayNumber}
              onClick={() => setActiveDay(day.dayNumber)}
              style={{
                padding: '1rem',
                textAlign: 'left',
                background: activeDay === day.dayNumber ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                color: activeDay === day.dayNumber ? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '0.5rem',
                fontWeight: activeDay === day.dayNumber ? 600 : 400
              }}
            >
              Day {day.dayNumber} - {day.title}
              <span style={{ display: 'block', fontSize: '0.75rem', opacity: 0.8, marginTop: '0.25rem' }}>
                {day.activities.length} activities
              </span>
            </button>
          ))}
        </div>

        {/* Timeline Planner */}
        <div className="card" style={{ flex: 1, padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Day {activeDay} Itinerary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {trip.days.find(d => d.dayNumber === activeDay)?.activities.sort((a, b) => a.time.localeCompare(b.time)).map((act, index) => (
              <div key={index} style={{ display: 'flex', gap: '1rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '0.5rem', background: 'var(--bg-primary)' }}>
                <div style={{ fontWeight: 600, color: 'var(--accent-primary)', minWidth: '60px' }}>{act.time}</div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{act.title}</h4>
                  <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {act.duration}h</span>
                    {act.location && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={14} /> {act.location}</span>}
                    {act.cost > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)' }}><DollarSign size={14} /> ${act.cost}</span>}
                  </div>
                </div>
              </div>
            ))}
            {trip.days.find(d => d.dayNumber === activeDay)?.activities.length === 0 && (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No activities planned for this day yet.</p>
            )}
          </div>

          <h3 style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginBottom: '1rem' }}>Add Activity</h3>
          <form onSubmit={addActivity} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input type="text" className="search-input" placeholder="Activity Title" required value={newActivity.title} onChange={e => setNewActivity({...newActivity, title: e.target.value})} />
            <input type="text" className="search-input" placeholder="Location" value={newActivity.location} onChange={e => setNewActivity({...newActivity, location: e.target.value})} />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input type="time" className="search-input" style={{ flex: 1 }} required value={newActivity.time} onChange={e => setNewActivity({...newActivity, time: e.target.value})} />
              <input type="number" className="search-input" placeholder="Duration (h)" style={{ flex: 1 }} min="0.5" step="0.5" required value={newActivity.duration} onChange={e => setNewActivity({...newActivity, duration: Number(e.target.value)})} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <select className="search-input" style={{ flex: 1 }} value={newActivity.type} onChange={e => setNewActivity({...newActivity, type: e.target.value})}>
                <option value="sightseeing">Sightseeing</option>
                <option value="food">Food & Dining</option>
                <option value="transport">Transport</option>
                <option value="adventure">Adventure</option>
              </select>
              <input type="number" className="search-input" placeholder="Cost ($)" style={{ width: '100px' }} value={newActivity.cost} onChange={e => setNewActivity({...newActivity, cost: Number(e.target.value)})} />
            </div>
            <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1' }}><Plus size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }}/> Add to Day {activeDay}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ItineraryPlanner;
