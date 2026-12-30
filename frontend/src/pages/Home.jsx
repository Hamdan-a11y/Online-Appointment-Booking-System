import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data));
    api.get('/providers').then((res) => setProviders(res.data));
  }, []);

  return (
    <div className="container mt-4">
      <div className="p-4 mb-4 bg-light rounded">
        <h1>Welcome to Clinic Care</h1>
        <Link to="/book" className="btn btn-success mt-2">Book a Service</Link>
      </div>

      <h3>Our Services</h3>
      <div className="row mb-4">
        {services.map((s) => (
          <div className="col-md-4 mb-3" key={s.id}>
            <div className="card h-100"><div className="card-body">
              <h5>{s.service_name}</h5>
              <p className="text-muted">{s.duration} mins — ${s.price}</p>
            </div></div>
          </div>
        ))}
      </div>

      <h3>Our Providers</h3>
      <div className="row">
        {providers.map((p) => (
          <div className="col-md-4 mb-3" key={p.id}>
            <div className="card h-100"><div className="card-body">
              <h5>{p.user_name}</h5>
              <p className="text-muted">{p.specialization} • {p.experience} years</p>
            </div></div>
          </div>
        ))}
      </div>
    </div>
  );
}