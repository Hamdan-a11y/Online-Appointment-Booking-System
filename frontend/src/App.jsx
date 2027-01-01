import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import BookAppointment from './components/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import AdminDashboard from './pages/AdminDashboard';
import ProviderSchedule from './pages/ProviderSchedule';

export default function App() {
  return (
    <>
    <Navbar />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path='/' element={<Home/>} />
      <Route path='/book' element={<BookAppointment/>} />
      <Route path='/appointments' element={<MyAppointments/>} />
      <Route path='admin' element={<AdminDashboard/>} />
      <Route path="/schedule" element={<ProviderSchedule />} />
    </Routes>
    </>
  );
}