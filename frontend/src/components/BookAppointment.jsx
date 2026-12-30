import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function BookService() {
  const [providers, setproviders] = useState([]);
  const [services, setServices] = useState([]);
  const [providerId, setProviderId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/providers').then((res) => setproviders(res.data));
    api.get('/services').then((res) => setServices(res.data));
  }, []);

  useEffect(() => {
    if (providerId && serviceId && date) {
      setSelectedSlot('');
      api.get(`/availability/${providerId}/slots?date=${date}&serviceId=${serviceId}`)
        .then((res) => setSlots(res.data))
        .catch(() => setSlots([]));
    }
  }, [providerId, serviceId, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/appointments', {
        provider_id: providerId, service_id: serviceId, appointment_date: date, start_time: selectedSlot, notes
      });
      navigate('/appointments');
    } catch (err) {
      setError(err.response?.data?.error || 'Appointment failed');
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: '550px' }}>
      <h2 className="mb-3">Book a Service</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <select className="form-select mb-3" value={providerId} onChange={(e) => setProviderId(e.target.value)} required>
          <option value="">Choose Provider</option>
          {providers.map((p) => <option key={p.id} value={p.id}>{p.user_name} ({p.specialization})</option>)}
        </select>

        <select className="form-select mb-3" value={serviceId} onChange={(e) => setServiceId(e.target.value)} required>
          <option value="">Choose Lesson</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.service_name} ({s.duration}m - ${s.price})</option>)}
        </select>

        <input type="date" className="form-control mb-3" value={date} onChange={(e) => setDate(e.target.value)} required />

        {slots.length > 0 && (
          <div className="mb-3">
            <label className="form-label">Available Slots:</label>
            <div className="d-flex flex-wrap gap-2">
              {slots.map((s) => (
                <button type="button" key={s.start_time}
                  className={`btn btn-sm ${selectedSlot === s.start_time ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setSelectedSlot(s.start_time)}>
                  {s.start_time.slice(0, 5)}
                </button>
              ))}
            </div>
          </div>
        )}

        <textarea className="form-control mb-3" placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button className="btn btn-success w-100" type="submit" disabled={!selectedSlot}>Confirm Appointment</button>
      </form>
    </div>
  );
}