import { useState, useEffect } from 'react';
import { api } from '../services/api';
import fondoDashboard from '../assets/fondo-dashboard.png';

interface Transaction {
  id: number;
  type: string;
  amount: number;
  currency: string;
  status: string;
  description: string;
  createdAt: string;
  wallet: {
    name: string;
  };
  toWallet?: {
    name: string;
  };
}

export const Transactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions');
      setTransactions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'DEPOSIT': return '💰';
      case 'WITHDRAWAL': return '💸';
      case 'BUY': return '📈';
      case 'SELL': return '📉';
      case 'TRANSFER': return '🔄';
      default: return '💳';
    }
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'DEPOSIT': return 'text-green-600';
      case 'WITHDRAWAL': return 'text-red-600';
      case 'BUY': return 'text-blue-600';
      case 'SELL': return 'text-orange-600';
      case 'TRANSFER': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredTransactions = filter === 'all' 
    ? transactions 
    : transactions.filter(t => t.type === filter);

  const goBack = () => {
    window.location.href = '/dashboard';
  };

  if (loading) {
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
          <p className="text-gray-800 text-lg font-semibold">Cargando historial...</p>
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
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <button onClick={goBack} className="text-black hover:text-yellow-600 flex items-center gap-1 transition-colors">
              ← Volver
            </button>
            <h1 className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text">
              Movimientos
            </h1>
            <div className="w-16"></div> {/* Espacio vacío para centrar */}
          </div>
        </div>

        {/* Filtros */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilter('DEPOSIT')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'DEPOSIT'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              💰 Depósitos
            </button>
            <button
              onClick={() => setFilter('WITHDRAWAL')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'WITHDRAWAL'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              💸 Retiros
            </button>
            <button
              onClick={() => setFilter('BUY')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'BUY'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              📈 Compras
            </button>
            <button
              onClick={() => setFilter('SELL')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'SELL'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              📉 Ventas
            </button>
            <button
              onClick={() => setFilter('TRANSFER')}
              className={`px-4 py-2 rounded-lg font-bold transition-all duration-300 ${
                filter === 'TRANSFER'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black shadow-lg'
                  : 'bg-white/20 backdrop-blur-sm border-2 border-black/20 text-black hover:bg-white/30'
              }`}
            >
              🔄 Transferencias
            </button>
          </div>
        </div>

        {/* Lista de transacciones */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-6">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No hay movimientos para mostrar</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((tx) => (
                <div key={tx.id} className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-4 hover:bg-white/30 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="text-3xl">{getTypeIcon(tx.type)}</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className={`font-bold ${getTypeColor(tx.type)}`}>
                            {tx.type}
                          </span>
                          <p className="text-gray-700 text-sm mt-1">{tx.description}</p>
                        </div>
                        <span className="text-xs text-gray-500">{formatDate(tx.createdAt)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xl font-bold text-black">
                          {tx.type === 'WITHDRAWAL' || tx.type === 'SELL' ? '-' : '+'}
                          {tx.amount.toFixed(2)} {tx.currency}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          tx.status === 'COMPLETED' 
                            ? 'bg-green-500/20 text-green-700 border border-green-500/30' 
                            : 'bg-yellow-500/20 text-yellow-700 border border-yellow-500/30'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      {tx.toWallet && (
                        <p className="text-xs text-gray-500 mt-2">
                          → Hacia: {tx.toWallet.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Transactions;