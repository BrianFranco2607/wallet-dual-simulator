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

export const FiatOperations = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [selectedWallet, setSelectedWallet] = useState('');
  const [amount, setAmount] = useState('');
  const [operation, setOperation] = useState<'deposit' | 'withdraw'>('deposit');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchFiatWallets();
  }, []);

  const fetchFiatWallets = async () => {
    try {
      const response = await api.get('/wallets');
      const allWallets = response.data.wallets || response.data;
      const fiatWallets = allWallets.filter((w: Wallet) => w.type === 'FIAT');
      setWallets(fiatWallets);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!selectedWallet || !amount || parseFloat(amount) <= 0) {
      setError('Completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      const endpoint = operation === 'deposit' ? '/fiat/deposit' : '/fiat/withdraw';
      await api.post(endpoint, {
        walletId: parseInt(selectedWallet),
        amount: parseFloat(amount),
        currency: wallets.find(w => w.id === parseInt(selectedWallet))?.currency
      });

      setSuccess(`✅ ${operation === 'deposit' ? 'Depósito' : 'Retiro'} exitoso!`);
      setAmount('');
      
      const updatedWallets = await api.get('/wallets');
      const allWallets = updatedWallets.data.wallets || updatedWallets.data;
      setWallets(allWallets.filter((w: Wallet) => w.type === 'FIAT'));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error en la operación');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    window.location.href = '/dashboard';
  };

  const selectedWalletData = wallets.find(w => w.id === parseInt(selectedWallet));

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
            Operaciones FIAT
          </h1>

          <div className="flex gap-3 mb-6">
            <button
              className={`flex-1 py-2 rounded-lg font-bold transition-all duration-300 ${
                operation === 'deposit' 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg' 
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
              onClick={() => setOperation('deposit')}
            >
              💰 Depositar
            </button>
            <button
              className={`flex-1 py-2 rounded-lg font-bold transition-all duration-300 ${
                operation === 'withdraw' 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg' 
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
              onClick={() => setOperation('withdraw')}
            >
              💸 Retirar
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label className="block text-gray-800 text-sm font-semibold mb-2">Wallet</label>
              <select
                value={selectedWallet}
                onChange={(e) => setSelectedWallet(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                required
                disabled={loading}
              >
                <option value="">Selecciona una wallet</option>
                {wallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} - ${wallet.balance.toFixed(2)} {wallet.currency}
                  </option>
                ))}
              </select>
            </div>

            {selectedWalletData && (
              <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-3">
                <p className="text-gray-800">
                  Balance disponible: <span className="font-bold">${selectedWalletData.balance.toFixed(2)} {selectedWalletData.currency}</span>
                </p>
              </div>
            )}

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
              {loading ? 'Procesando...' : operation === 'deposit' ? 'Depositar' : 'Retirar'}
            </button>

            {operation === 'withdraw' && selectedWalletData && parseFloat(amount) > selectedWalletData.balance && (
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
export default FiatOperations;