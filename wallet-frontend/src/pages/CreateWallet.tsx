import { useState, useEffect } from 'react';
import { api } from '../services/api';
import fondoDashboard from '../assets/fondo-dashboard.png';

export const CreateWallet = () => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'FIAT' | 'CRYPTO'>('FIAT');
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [walletCount, setWalletCount] = useState(0);
  const [maxWallets] = useState(10);
  const [loadingCount, setLoadingCount] = useState(true);

  useEffect(() => {
    fetchWalletCount();
  }, []);

  const fetchWalletCount = async () => {
    try {
      const response = await api.get('/wallets');
      setWalletCount(response.data.wallets?.length || response.data.length || 0);
      setLoadingCount(false);
    } catch (error) {
      console.error('Error fetching wallet count:', error);
      setLoadingCount(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('/wallets', { name, type, currency });
      setSuccess(true);
      setName('');
      setType('FIAT');
      setCurrency('USD');
      setWalletCount(prev => prev + 1);
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);
    } catch (err: any) {
      if (err.response?.data?.code === 'MAX_WALLETS_REACHED') {
        setError(`❌ Has alcanzado el límite máximo de ${maxWallets} wallets por cuenta`);
      } else {
        setError(err.response?.data?.message || 'Error al crear wallet');
      }
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    window.location.href = '/dashboard';
  };

  const canCreateMore = walletCount < maxWallets;

  if (loadingCount) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: `url(${fondoDashboard})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]"></div>
        <div className="relative z-10 text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800 text-lg font-semibold">Cargando...</p>
        </div>
      </div>
    );
  }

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
            Crear Nueva Wallet
          </h1>
          
          {/* Indicador de límite */}
          <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-4 mb-6">
            <p className="text-gray-800 font-semibold mb-2">
              Wallets: {walletCount} / {maxWallets}
            </p>
            <div className="w-full bg-white/30 rounded-full h-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(walletCount / maxWallets) * 100}%` }}
              ></div>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-800 p-3 rounded-lg text-sm backdrop-blur-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/20 border border-green-500 text-green-800 p-3 rounded-lg text-sm backdrop-blur-sm">
                ✅ Wallet creada exitosamente! Redirigiendo...
              </div>
            )}
            
            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                placeholder="Mi Wallet"
                required
                disabled={loading || success || !canCreateMore}
              />
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Tipo</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-gray-800">
                  <input
                    type="radio"
                    value="FIAT"
                    checked={type === 'FIAT'}
                    onChange={(e) => {
                      setType(e.target.value as 'FIAT');
                      setCurrency('USD');
                    }}
                    disabled={loading || success || !canCreateMore}
                    className="accent-yellow-500"
                  />
                  FIAT
                </label>
                <label className="flex items-center gap-2 text-gray-800">
                  <input
                    type="radio"
                    value="CRYPTO"
                    checked={type === 'CRYPTO'}
                    onChange={(e) => {
                      setType(e.target.value as 'CRYPTO');
                      setCurrency('BTC');
                    }}
                    disabled={loading || success || !canCreateMore}
                    className="accent-yellow-500"
                  />
                  Crypto
                </label>
              </div>
            </div>

            <div>
              <label className="block text-gray-800 text-sm font-semibold mb-2">Moneda</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all"
                disabled={loading || success || !canCreateMore}
              >
                {type === 'FIAT' ? (
                  <>
                    <option value="USD">USD - Dólar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - Libra</option>
                    <option value="COP">COP - Peso Colombiano</option>
                  </>
                ) : (
                  <>
                    <option value="BTC">BTC - Bitcoin</option>
                    <option value="ETH">ETH - Ethereum</option>
                    <option value="USDT">USDT - Tether</option>
                    <option value="SOL">SOL - Solana</option>
                  </>
                )}
              </select>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-lg font-bold transition-all duration-300 ${
                !canCreateMore 
                  ? 'bg-gray-400 cursor-not-allowed text-gray-600'
                  : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black hover:from-yellow-600 hover:to-yellow-700 hover:scale-[1.02] shadow-lg'
              }`}
              disabled={loading || success || !canCreateMore}
            >
              {!canCreateMore 
                ? 'Límite alcanzado' 
                : loading 
                  ? 'Creando...' 
                  : success 
                    ? 'Creada!' 
                    : 'Crear Wallet'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CreateWallet;