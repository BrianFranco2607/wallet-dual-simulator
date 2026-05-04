import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { io } from 'socket.io-client';
import fondoDashboard from '../assets/fondo-dashboard.png';

interface Wallet {
  id: number;
  name: string;
  currency: string;
  balance: number;
  type: string;
}

interface CryptoPrice {
  [key: string]: number;
}

export const CryptoOperations = () => {
  const [fiatWallets, setFiatWallets] = useState<Wallet[]>([]);
  const [cryptoWallets, setCryptoWallets] = useState<Wallet[]>([]);
  const [operation, setOperation] = useState<'buy' | 'sell'>('buy');
  const [fromWallet, setFromWallet] = useState('');
  const [toWallet, setToWallet] = useState('');
  const [cryptoCurrency, setCryptoCurrency] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [prices, setPrices] = useState<CryptoPrice>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchWallets();
    fetchPrices();
    const socket = connectWebSocket();
    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchWallets = async () => {
    try {
      const response = await api.get('/wallets');
      const allWallets = response.data.wallets || response.data;
      setFiatWallets(allWallets.filter((w: Wallet) => w.type === 'FIAT'));
      setCryptoWallets(allWallets.filter((w: Wallet) => w.type === 'CRYPTO'));
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const fetchPrices = async () => {
    try {
      const response = await api.get('/crypto/prices');
      setPrices(response.data);
    } catch (error) {
      console.error('Error fetching prices:', error);
    }
  };

  const connectWebSocket = () => {
    const token = localStorage.getItem('token');
    const socket = io('http://localhost:3000', {
      auth: { token }
    });

    socket.on('prices-update', (data: CryptoPrice) => {
      setPrices(data);
    });

    return socket;
  };

  const handleOperation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!fromWallet || !toWallet || !amount || parseFloat(amount) <= 0) {
      setError('Completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      const endpoint = operation === 'buy' ? '/crypto/buy' : '/crypto/sell';
      await api.post(endpoint, {
        fromWalletId: parseInt(fromWallet),
        toWalletId: parseInt(toWallet),
        cryptoCurrency,
        amount: parseFloat(amount)
      });

      setSuccess(`✅ ${operation === 'buy' ? 'Compra' : 'Venta'} exitosa!`);
      setAmount('');
      fetchWallets();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error en la operación');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!amount || !cryptoCurrency || !prices[`${cryptoCurrency}-USD`]) return '0.00';
    const price = prices[`${cryptoCurrency}-USD`];
    return (parseFloat(amount) * price).toFixed(2);
  };

  const goBack = () => {
    window.location.href = '/dashboard';
  };

  const selectedFromWallet = operation === 'buy' 
    ? fiatWallets.find(w => w.id === parseInt(fromWallet))
    : cryptoWallets.find(w => w.id === parseInt(fromWallet));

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
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-8 w-full max-w-2xl">
          <button onClick={goBack} className="text-black hover:text-yellow-600 mb-4 flex items-center gap-1 transition-colors">
            ← Volver al Dashboard
          </button>

          <h1 className="text-3xl font-black text-center mb-6 bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text">
            Operaciones Crypto
          </h1>

          <div className="flex gap-3 mb-6">
            <button
              className={`flex-1 py-2 rounded-lg font-bold transition-all duration-300 ${
                operation === 'buy' 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg' 
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
              onClick={() => {
                setOperation('buy');
                setFromWallet('');
                setToWallet('');
              }}
            >
              📈 Comprar
            </button>
            <button
              className={`flex-1 py-2 rounded-lg font-bold transition-all duration-300 ${
                operation === 'sell' 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg' 
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
              onClick={() => {
                setOperation('sell');
                setFromWallet('');
                setToWallet('');
              }}
            >
              📉 Vender
            </button>
          </div>

          <form onSubmit={handleOperation} className="space-y-4">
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

            <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-4 text-center">
              <p className="text-gray-800">Precio {cryptoCurrency}</p>
              <p className="text-3xl font-bold text-yellow-600">${prices[`${cryptoCurrency}-USD`]?.toFixed(2) || '0.00'}</p>
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Criptomoneda</label>
              <select
                value={cryptoCurrency}
                onChange={(e) => setCryptoCurrency(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
              >
                <option value="BTC">Bitcoin (BTC)</option>
                <option value="ETH">Ethereum (ETH)</option>
                <option value="USDT">Tether (USDT)</option>
                <option value="SOL">Solana (SOL)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">
                {operation === 'buy' ? 'Desde (Wallet FIAT)' : 'Desde (Wallet Crypto)'}
              </label>
              <select
                value={fromWallet}
                onChange={(e) => setFromWallet(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                required
              >
                <option value="">Selecciona wallet</option>
                {(operation === 'buy' ? fiatWallets : cryptoWallets).map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} - {wallet.balance.toFixed(4)} {wallet.currency}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">
                {operation === 'buy' ? 'Hacia (Wallet Crypto)' : 'Hacia (Wallet FIAT)'}
              </label>
              <select
                value={toWallet}
                onChange={(e) => setToWallet(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                required
              >
                <option value="">Selecciona wallet</option>
                {(operation === 'buy' ? cryptoWallets : fiatWallets).map((wallet) => (
                  <option key={wallet.id} value={wallet.id}>
                    {wallet.name} - {wallet.balance.toFixed(4)} {wallet.currency}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Cantidad</label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                placeholder={`0.0000 ${cryptoCurrency}`}
                required
                disabled={loading}
              />
            </div>

            {amount && selectedFromWallet && (
              <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-4">
                <p className="text-gray-800">
                  {operation === 'buy' ? 'Total a pagar:' : 'Total a recibir:'}
                </p>
                <p className="text-2xl font-bold text-yellow-600">
                  ${calculateTotal()} USD
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Procesando...' : operation === 'buy' ? 'Comprar' : 'Vender'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CryptoOperations;