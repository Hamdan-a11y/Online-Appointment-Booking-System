import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { service_name: '', description: '', duration: '', price: '' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState('');

  const loadStats = () => {
    api.get('/dashboard').then((res) => setStats(res.data));
    api.get('/services').then((res) => setServices(res.data));
  };

  useEffect(() => { loadStats(); }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, form);
        setMsg('Service updated!');
      } else {
        await api.post('/services', form);
        setMsg('Service added!');
      }
      resetForm();
      loadStats();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save service');
    }
  };

  const handleEdit = (service) => {
    setMsg('');
    setEditingId(service.id);
    setForm({
      service_name: service.service_name,
      description: service.description || '',
      duration: service.duration,
      price: service.price,
      status: service.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    setMsg('');
    try {
      await api.delete(`/services/${id}`);
      if (editingId === id) resetForm();
      setMsg('Service deleted!');
      loadStats();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete service');
    }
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

      <h5>{editingId ? 'Edit Service' : 'Add New Service'}</h5>
      {msg && <div className="alert alert-success">{msg}</div>}
      <form onSubmit={handleSubmit} style={{ maxWidth: '450px' }}>
        <input className="form-control mb-2" placeholder="Service Name" value={form.service_name}
          onChange={(e) => setForm({ ...form, service_name: e.target.value })} required />
        <input className="form-control mb-2" placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <input className="form-control mb-2" type="number" placeholder="Duration (mins)" value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })} required />
        <input className="form-control mb-2" type="number" step="0.01" placeholder="Price" value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <button className="btn btn-primary" type="submit">
          {editingId ? 'Update Service' : 'Add Service'}
        </button>
        {editingId && (
          <button type="button" className="btn btn-secondary ms-2" onClick={resetForm}>Cancel</button>
        )}
      </form>

      <h5 className="mt-4">Services</h5>
      <table className="table table-bordered">
        <thead>
          <tr><th>Service</th><th>Duration (mins)</th><th>Price</th><th>Action</th></tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={s.id}>
              <td>{s.service_name}</td>
              <td>{s.duration}</td>
              <td>${s.price}</td>
              <td>
                <button className="btn btn-sm btn-warning me-1" onClick={() => handleEdit(s)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}