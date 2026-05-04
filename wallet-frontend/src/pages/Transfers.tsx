import { useState, useEffect } from 'react';
import { api } from '../services/api';
import fondoDashboard from '../assets/fondo-dashboard.png';

interface Wallet {
  id: number;
  name: string;
  currency: string;
  balance: number;
  type: string;
}

export const Transfers = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [fromWallet, setFromWallet] = useState('');
  const [toEmail, setToEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await api.get('/wallets');
      const allWallets = response.data.wallets || response.data;
      setWallets(allWallets);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!fromWallet || !toEmail || !amount || parseFloat(amount) <= 0) {
      setError('Completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      await api.post('/transactions/transfer', {
        fromWalletId: parseInt(fromWallet),
        toUserEmail: toEmail,
        amount: parseFloat(amount)
      });

      setSuccess(`✅ Transferencia exitosa a ${toEmail}`);
      setAmount('');
      setToEmail('');
      fetchWallets();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error en la transferencia');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    window.location.href = '/dashboard';
  };

  const selectedWallet = wallets.find(w => w.id === parseInt(fromWallet));

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url(${fondoDashboard})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]"></div>
      
      <div className="relative z-10 container mx-auto px-4 py-8 flex items-center justify-center min-h-screen">
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-8 w-full max-w-md">
          <button onClick={goBack} className="text-black hover:text-yellow-600 mb-4 flex items-center gap-1 transition-colors">
            ← Volver al Dashboard
          </button>

          <h1 className="text-3xl font-black text-center mb-6 bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text">
            Transferir Dinero
          </h1>

          <form onSubmit={handleTransfer} className="space-y-4">
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-800 p-3 rounded-lg text-sm backdrop-blur-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/20 border border-green-500 text-green-800 p-3 rounded-lg text-sm backdrop-blur-sm">
                {success}
              </div>
            )}

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Desde (tu wallet)</label>
              <select
                value={fromWallet}
                onChange={(e) => setFromWallet(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                required
              >
                <option value="">Selecciona tu wallet</option>
                {wallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} - {wallet.balance.toFixed(2)} {wallet.currency}
                  </option>
                ))}
              </select>
            </div>

            {selectedWallet && (
              <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-3">
                <p className="text-gray-800">
                  Balance disponible: <span className="font-bold">{selectedWallet.balance.toFixed(2)} {selectedWallet.currency}</span>
                </p>
              </div>
            )}

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Email del destinatario</label>
              <input
                type="email"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                placeholder="usuario@email.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Monto</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                placeholder="0.00"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Transferir'}
            </button>

            {selectedWallet && parseFloat(amount) > selectedWallet.balance && (
              <p className="text-yellow-600 text-sm text-center">
                ⚠️ El monto no puede exceder tu balance
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
export default Transfers;