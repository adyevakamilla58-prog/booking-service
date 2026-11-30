import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Location from './pages/Location';
import Rental from './pages/Rental';
import SphereDetail from './pages/SphereDetail';
import MyBookings from './pages/myBooking';
import Payment from './pages/Payment';
import AdminPanel from './pages/AdminPanel';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="login" element={<Login />} />
                    <Route path="register" element={<Register />} />
                    <Route path="location" element={<Location />} />
                    <Route path="rental" element={<Rental />} />
                    <Route path="sphere/:slug" element={<SphereDetail />} />
                    <Route path="my-bookings" element={<MyBookings />} />
                    <Route path="payment" element={<Payment />} />
                    <Route path="admin" element={<AdminPanel />} />

                    <Route path="*" element={<h1 style={{textAlign: 'center', padding: '50px'}}>Страница не найдена (404)</h1>} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
