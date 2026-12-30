import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ service_name: '', description: '', duration: '', price: '' });
  const [msg, setMsg] = useState('');

  const loadStats = () => {
    api.get('/dashboard').then((res) => setStats(res.data));
  };

  useEffect(() => { loadStats(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/services', form);
    setMsg('Service added!');
    setForm({ service_name: '', description: '', duration: '', price: '' });
    loadStats();
  };

  if (!stats) return <div className="container mt-4">Loading...</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Admin Dashboard</h2>

      <div className="row mb-4">
        <div className="col-md-4"><div className="card p-3">
          <h6>Total Customers</h6><h3>{stats.total_customers}</h3>
        </div></div>
        <div className="col-md-4"><div className="card p-3">
          <h6>Total Providers</h6><h3>{stats.total_providers}</h3>
        </div></div>
        <div className="col-md-4"><div className="card p-3">
          <h6>Total Revenue</h6><h3>${stats.total_revenue}</h3>
        </div></div>
      </div>

      <h5>Appointments by Status</h5>
      <ul className="list-group mb-4" style={{ maxWidth: '400px' }}>
        {stats.byStatus.map((s) => (
          <li key={s.status} className="list-group-item d-flex justify-content-between">
            <span>{s.status}</span><strong>{s.count}</strong>
          </li>
        ))}
      </ul>

      <h5>Add New Service</h5>
      {msg && <div className="alert alert-success">{msg}</div>}
      <form onSubmit={handleCreate} style={{ maxWidth: '450px' }}>
        <input className="form-control mb-2" placeholder="Service Name" value={form.service_name}
          onChange={(e) => setForm({ ...form, service_name: e.target.value })} required />
        <input className="form-control mb-2" placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <input className="form-control mb-2" type="number" placeholder="Duration (mins)" value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })} required />
        <input className="form-control mb-2" type="number" placeholder="Price" value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <button className="btn btn-primary" type="submit">Add Service</button>
      </form>
    </div>
  );
}