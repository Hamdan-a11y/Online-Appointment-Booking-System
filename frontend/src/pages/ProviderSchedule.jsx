import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function ProviderSchedule() {
  const [providers, setProviders] = useState([]);
  const [avail, setAvail] = useState({ provider_id: '', day_of_week: 'monday', start_time: '09:00', end_time: '17:00' });
  const [block, setBlock] = useState({ provider_id: '', blocked_date: '', start_time: '', end_time: '', reason: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/providers').then((res) => setProviders(res.data));
  }, []);

  const handleAvail = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/availability', {
        ...avail,
        start_time: `${avail.start_time}:00`,
        end_time: `${avail.end_time}:00`,
      });
      setMsg('Weekly availability saved!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save availability');
    }
  };

  const handleBlock = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/availability/block', {
        ...block,
        start_time: block.start_time ? `${block.start_time}:00` : null,
        end_time: block.end_time ? `${block.end_time}:00` : null,
      });
      setMsg('Date/slot blocked!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to block slot');
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Manage Schedule</h2>
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card p-3">
            <h5>Add Weekly Working Hours</h5>
            <form onSubmit={handleAvail}>
              <select className="form-select mb-2" value={avail.provider_id}
                onChange={(e) => setAvail({ ...avail, provider_id: e.target.value })} required>
                <option value="">Choose Provider</option>
                {providers.map((p) => <option key={p.id} value={p.id}>{p.user_name || p.name}</option>)}
              </select>
              <select className="form-select mb-2" value={avail.day_of_week}
                onChange={(e) => setAvail({ ...avail, day_of_week: e.target.value })}>
                {['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input type="time" className="form-control mb-2" value={avail.start_time}
                onChange={(e) => setAvail({ ...avail, start_time: e.target.value })} required />
              <input type="time" className="form-control mb-2" value={avail.end_time}
                onChange={(e) => setAvail({ ...avail, end_time: e.target.value })} required />
              <button className="btn btn-primary" type="submit">Save Hours</button>
            </form>
          </div>
        </div>

        <div className="col-md-6 mb-4">
          <div className="card p-3">
            <h5>Block Unavailable Date / Time</h5>
            <form onSubmit={handleBlock}>
              <select className="form-select mb-2" value={block.provider_id}
                onChange={(e) => setBlock({ ...block, provider_id: e.target.value })} required>
                <option value="">Choose Provider</option>
                {providers.map((p) => <option key={p.id} value={p.id}>{p.user_name || p.name}</option>)}
              </select>
              <input type="date" className="form-control mb-2" value={block.blocked_date}
                onChange={(e) => setBlock({ ...block, blocked_date: e.target.value })} required />
              <input type="time" className="form-control mb-2" placeholder="Start (optional)" value={block.start_time}
                onChange={(e) => setBlock({ ...block, start_time: e.target.value })} />
              <input type="time" className="form-control mb-2" placeholder="End (optional)" value={block.end_time}
                onChange={(e) => setBlock({ ...block, end_time: e.target.value })} />
              <input className="form-control mb-2" placeholder="Reason (optional)" value={block.reason}
                onChange={(e) => setBlock({ ...block, reason: e.target.value })} />
              <button className="btn btn-danger" type="submit">Block Date / Slot</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}