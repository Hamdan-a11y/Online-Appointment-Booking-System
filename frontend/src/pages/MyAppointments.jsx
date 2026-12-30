import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);

  const loadAppointments = () => {
    api.get('/appointments').then((res) => setAppointments(res.data));
  };

  useEffect(() => { loadAppointments(); }, []);

  const handleCancel = async (id) => {
    await api.patch(`/appointments/${id}/cancel`);
    loadAppointments();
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
                <td><span className={`badge bg-${a.status === 'cancelled' ? 'danger' : 'primary'}`}>{a.status}</span></td>
                <td>
                  {(a.status === 'pending' || a.status === 'confirmed') && (
                    <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a.id)}>Cancel</button>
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