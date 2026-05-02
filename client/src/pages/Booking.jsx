import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Hotel, CheckCircle, CreditCard } from 'lucide-react';

const Booking = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    destinationId: '',
    startDate: '',
    endDate: '',
    travelers: 2,
    hotel: { name: 'Grand Plaza Resort', stars: 4, pricePerNight: 120 },
    transport: { type: 'flight', price: 350 }
  });
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/auth');

    fetch('http://localhost:5000/api/destinations?limit=20')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setDestinations(data.destinations);
          if (data.destinations.length > 0) {
            setBookingData(prev => ({ ...prev, destinationId: data.destinations[0]._id }));
          }
        }
        setLoading(false);
      });
  }, [navigate]);

  const calculateTotal = () => {
    if (!bookingData.startDate || !bookingData.endDate) return 0;
    const days = Math.ceil((new Date(bookingData.endDate) - new Date(bookingData.startDate)) / (1000 * 60 * 60 * 24));
    if (days <= 0) return 0;
    
    const hotelCost = days * bookingData.hotel.pricePerNight;
    const transportCost = bookingData.travelers * bookingData.transport.price;
    return hotelCost + transportCost;
  };

  const handleBooking = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          destination: bookingData.destinationId,
          hotel: bookingData.hotel,
          transport: bookingData.transport,
          travelers: bookingData.travelers,
          totalCost: calculateTotal()
        })
      });
      const data = await res.json();
      if (data.success) {
        setConfirmation(data.bookingRef);
        setStep(3);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="container" style={{ padding: '2rem 0', maxWidth: '800px' }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>Book Your Next Trip</h1>

      {/* Progress Steps */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '2px', background: 'var(--border-color)', zIndex: -1, transform: 'translateY(-50%)' }}></div>
        {[1, 2, 3].map(s => (
          <div key={s} style={{ 
            width: '40px', height: '40px', borderRadius: '50%', 
            background: step >= s ? 'var(--accent-primary)' : 'var(--bg-secondary)',
            border: `2px solid ${step >= s ? 'var(--accent-primary)' : 'var(--border-color)'}`,
            color: step >= s ? 'white' : 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600
          }}>
            {s === 3 && step === 3 ? <CheckCircle size={20} /> : s}
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ marginBottom: '1rem' }}>Trip Details</h2>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Destination</label>
              <select className="search-input" style={{ width: '100%' }} value={bookingData.destinationId} onChange={e => setBookingData({...bookingData, destinationId: e.target.value})}>
                {destinations.map(d => <option key={d._id} value={d._id}>{d.name}, {d.country}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Check-in</label>
                <input type="date" className="search-input" style={{ width: '100%' }} value={bookingData.startDate} onChange={e => setBookingData({...bookingData, startDate: e.target.value})} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Check-out</label>
                <input type="date" className="search-input" style={{ width: '100%' }} value={bookingData.endDate} onChange={e => setBookingData({...bookingData, endDate: e.target.value})} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Travelers</label>
              <input type="number" className="search-input" style={{ width: '100%' }} min="1" value={bookingData.travelers} onChange={e => setBookingData({...bookingData, travelers: Number(e.target.value)})} />
            </div>
            <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => setStep(2)} disabled={!bookingData.startDate || !bookingData.endDate}>
              Continue to Payment
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ marginBottom: '1rem' }}>Review & Pay</h2>
            
            <div style={{ background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Hotel size={20} /> Accommodation</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>{bookingData.hotel.name} ({bookingData.hotel.stars} Stars)</span>
                <span>${bookingData.hotel.pricePerNight} / night</span>
              </div>
            </div>

            <div style={{ background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Plane size={20} /> Transportation</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ textTransform: 'capitalize' }}>{bookingData.transport.type} (Round Trip)</span>
                <span>${bookingData.transport.price} / person</span>
              </div>
            </div>

            <div style={{ borderTop: '2px dashed var(--border-color)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 700 }}>
              <span>Total Cost</span>
              <span style={{ color: 'var(--accent-primary)' }}>${calculateTotal()}</span>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button className="btn-primary" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }} onClick={() => setStep(1)}>Back</button>
              <button className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} onClick={handleBooking}>
                <CreditCard size={20} /> Confirm & Pay
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <CheckCircle size={64} style={{ color: 'var(--success)', margin: '0 auto 1.5rem' }} />
            <h2 style={{ marginBottom: '1rem' }}>Booking Confirmed!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              Your trip has been successfully booked. Your booking reference is:
              <strong style={{ display: 'block', fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '0.5rem', letterSpacing: '2px' }}>
                {confirmation}
              </strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
              <button className="btn-primary" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }} onClick={() => {
                setStep(1);
                setConfirmation(null);
              }}>Book Another</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Booking;
