import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const canManage = user?.role === 'admin' || user?.role === 'provider';
  const canReschedule = user?.role === 'admin' || user?.role === 'customer';

  const loadAppointments = () => {
    api.get('/appointments').then((res) => setAppointments(res.data));
  };

  useEffect(() => { loadAppointments(); }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.error || 'Cancel failed');
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update appointment');
    }
  };

  const handleReschedule = async (id) => {
    const newDate = prompt('Enter new date (YYYY-MM-DD):');
    if (!newDate) return;
    const newTime = prompt('Enter new start time (24-hour, HH:MM):');
    if (!newTime) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(newTime)) {
      alert('Please use YYYY-MM-DD for the date and HH:MM for the time');
      return;
    }

    try {
      await api.put(`/appointments/${id}`, { appointment_date: newDate, start_time: `${newTime}:00` });
      loadAppointments();
    } catch (err) {
      alert(err.response?.data?.error || 'Reschedule failed');
    }
  };

  const badgeColor = (status) => {
    if (status === 'cancelled') return 'danger';
    if (status === 'completed') return 'success';
    return 'primary';
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">My Appointments</h2>
      {appointments.length === 0 ? (
        <p className="text-muted">No appointments yet.</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Date</th><th>Time</th><th>Service</th><th>Provider</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{a.appointment_date.slice(0, 10)}</td>
                <td>{a.start_time.slice(0, 5)} - {a.end_time.slice(0, 5)}</td>
                <td>{a.service_name}</td>
                <td>{a.provider_name}</td>
                <td><span className={`badge bg-${badgeColor(a.status)}`}>{a.status}</span></td>
                <td>
                  {canManage && a.status === 'pending' && (
                    <button className="btn btn-sm btn-success me-1" onClick={() => handleStatus(a.id, 'confirmed')}>Confirm</button>
                  )}
                  {canManage && a.status === 'confirmed' && (
                    <button className="btn btn-sm btn-secondary me-1" onClick={() => handleStatus(a.id, 'completed')}>Complete</button>
                  )}
                  {(a.status === 'pending' || a.status === 'confirmed') && (
                    <>
                      {canReschedule && (
                        <button className="btn btn-sm btn-warning me-1" onClick={() => handleReschedule(a.id)}>Reschedule</button>
                      )}
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a.id)}>Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}