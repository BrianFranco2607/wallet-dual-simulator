import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UpdateNotification } from './components/UpdateNotification';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CreateWallet = lazy(() => import('./pages/CreateWallet'));
const FiatOperations = lazy(() => import('./pages/FiatOperations'));
const CryptoOperations = lazy(() => import('./pages/CryptoOperations'));
const Transfers = lazy(() => import('./pages/Transfers'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Profile = lazy(() => import('./pages/Profile'));

const LoadingScreen = () => (
  <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-gray-600">Cargando...</p>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <UpdateNotification />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create-wallet" element={<CreateWallet />} />
          <Route path="/fiat-operations" element={<FiatOperations />} />
          <Route path="/crypto-operations" element={<CryptoOperations />} />
          <Route path="/transfers" element={<Transfers />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;