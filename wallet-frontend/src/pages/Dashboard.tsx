import { useEffect, useState, useRef } from 'react';
import { api } from '../services/api';
import { io } from 'socket.io-client';
import fondoDashboard from '../assets/fondo-dashboard.png';

interface Wallet {
  id: number;
  name: string;
  type: string;
  currency: string;
  balance: number;
}

interface CryptoPrice {
  [key: string]: number;
}

// Extender el tipo de Socket para incluir intervalId (sin NodeJS)
interface ExtendedSocket extends ReturnType<typeof io> {
  intervalId?: ReturnType<typeof setInterval>;
}

export const Dashboard = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [prices, setPrices] = useState<CryptoPrice>({});
  const [loading, setLoading] = useState(true);
  const socketRef = useRef<ExtendedSocket | null>(null);
  const lastFetchRef = useRef<number>(0);
  const FETCH_COOLDOWN = 2000;

  useEffect(() => {
    let mounted = true;
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let wsReconnectAttempts = 0;
    
    const loadData = async () => {
      setLoading(true);
      await fetchWallets(true);
      if (mounted) {
        connectWebSocket();
      }
    };
    
    loadData();

    const connectWebSocket = () => {
      if (!mounted) return;
      
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('⚠️ No hay token para WebSocket');
        return;
      }
      
      const wsUrl = window.location.hostname === 'localhost' 
        ? 'http://localhost:3000'
        : `http://${window.location.hostname}:3000`;
      
      console.log('🔌 Conectando a WebSocket en:', wsUrl);
      
      if (socketRef.current) {
        console.log('⚠️ Cerrando socket anterior');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      
      const socket = io(wsUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: false,
        timeout: 20000,
        forceNew: true
      }) as ExtendedSocket;

      socket.on('connect', () => {
        console.log('✅ WebSocket conectado');
        wsReconnectAttempts = 0;
        
        // Solicitar precios inmediatamente y cada 5 segundos
        socket.emit('request-prices');
        
        const intervalId = setInterval(() => {
          if (socket.connected) {
            socket.emit('request-prices');
          }
        }, 5000);
        
        socket.intervalId = intervalId;
      });

      socket.on('prices', (data) => {
        console.log('💰 Precios recibidos:', data);
        if (data && Object.keys(data).length > 0) {
          setPrices(data);
        }
      });

      socket.on('prices-update', (data) => {
        console.log('🔄 Precios actualizados:', data);
        if (data && Object.keys(data).length > 0) {
          setPrices(data);
        }
      });

      socket.on('balance-update', (data) => {
        console.log('💰 Balance update:', data);
        setWallets(prevWallets => 
          prevWallets.map(w => 
            w.id === data.walletId 
              ? { ...w, balance: data.newBalance }
              : w
          )
        );
      });

      socket.on('disconnect', (reason) => {
        console.log('❌ WebSocket desconectado:', reason);
        if (socket.intervalId) {
          clearInterval(socket.intervalId);
        }
        
        // Reintentar con backoff exponencial
        if (mounted) {
          const delay = Math.min(1000 * Math.pow(2, wsReconnectAttempts), 30000);
          wsReconnectAttempts++;
          console.log(`🔄 Reintentando en ${delay}ms...`);
          reconnectTimer = setTimeout(connectWebSocket, delay);
        }
      });

      socket.on('connect_error', (error) => {
        console.error('⚠️ Error WebSocket:', error.message);
      });

      socketRef.current = socket;
    };

    return () => {
      mounted = false;
      clearTimeout(reconnectTimer);
      if (socketRef.current) {
        if (socketRef.current.intervalId) {
          clearInterval(socketRef.current.intervalId);
        }
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  const fetchWallets = async (force = false) => {
    const now = Date.now();
    if (!force && now - lastFetchRef.current < FETCH_COOLDOWN) {
      console.log('⏳ Fetch cooldown, usando datos en caché');
      return;
    }
    lastFetchRef.current = now;
    
    try {
      const response = await api.get('/wallets', {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      const walletsData = response.data.wallets || response.data;
      console.log('📦 Datos frescos de wallets:', walletsData);
      setWallets(Array.isArray(walletsData) ? walletsData : []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching wallets:', error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/users/logout');
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
  };

  const goToCreateWallet = () => {
    window.location.href = '/create-wallet';
  };

  const goToFiatOperations = () => {
    window.location.href = '/fiat-operations';
  };

  const goToCryptoOperations = () => {
    window.location.href = '/crypto-operations';
  };

  const goToTransfers = () => {
    window.location.href = '/transfers';
  };

  const goToTransactions = () => {
    window.location.href = '/transactions';
  };

  const goToProfile = () => {
    window.location.href = '/profile';
  };

  if (loading) {
    return (
      <div 
        className="min-h-screen flex flex-col items-center justify-center"
        style={{
          backgroundImage: `url(${fondoDashboard})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]"></div>
        <div className="relative z-10 text-center px-4">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-800 text-lg font-semibold">Cargando tus wallets...</p>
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
      
      <div className="relative z-10 container mx-auto px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-4 sm:p-6 mb-4 sm:mb-8">
          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-center animate-pulse bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-transparent bg-clip-text drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] break-words px-2">
              SUPERWALLET
            </h1>
            
            {/* PRIMERA FILA */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 w-full max-w-2xl mx-auto">
              <button onClick={goToCreateWallet} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-black/20 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[80px] sm:min-w-[120px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">+ Añadir Wallet</span>
                <span className="sm:hidden">Añadir</span>
              </button>
              <button onClick={goToFiatOperations} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-black/20 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[60px] sm:min-w-[90px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">💰 FIAT</span>
                <span className="sm:hidden">FIAT</span>
              </button>
              <button onClick={goToCryptoOperations} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-black/20 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[70px] sm:min-w-[100px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">📈 Crypto</span>
                <span className="sm:hidden">Crypto</span>
              </button>
            </div>
            
            {/* SEGUNDA FILA */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 w-full max-w-2xl mx-auto">
              <button onClick={goToTransfers} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-black/20 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[70px] sm:min-w-[100px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">🔄 Transferir</span>
                <span className="sm:hidden">Transferir</span>
              </button>
              <button onClick={goToTransactions} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-black/20 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[70px] sm:min-w-[100px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">📜 Movimientos</span>
                <span className="sm:hidden">Movs</span>
              </button>
              <button onClick={goToProfile} className="backdrop-blur-md bg-blue-600/20 hover:bg-blue-600/30 text-blue-600 font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-blue-600/30 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[60px] sm:min-w-[90px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">👤 Perfil</span>
                <span className="sm:hidden">Perfil</span>
              </button>
              <button onClick={handleLogout} className="backdrop-blur-md bg-black/40 hover:bg-black/60 text-white font-bold py-2 px-2 sm:px-4 rounded-lg transition-all duration-300 border-2 border-yellow-500/50 text-xs sm:text-sm md:text-base shadow-md flex-1 min-w-[60px] sm:min-w-[90px] whitespace-nowrap hover:scale-105 transform">
                <span className="hidden sm:inline">🚪 Salir</span>
                <span className="sm:hidden">Salir</span>
              </button>
            </div>
          </div>
        </div>

        {/* Precios en tiempo real */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-4 sm:p-6 mb-4 sm:mb-8">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-black mb-3 sm:mb-4 flex items-center gap-2">
            <span className="w-1 h-5 sm:h-6 bg-yellow-500 rounded-full"></span>
            Precios en Tiempo Real
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {prices && Object.keys(prices).length > 0 ? (
              Object.entries(prices).map(([pair, price]) => (
                <div key={pair} className="backdrop-blur-sm bg-white/20 border-2 border-black/20 rounded-xl p-3 sm:p-4 hover:bg-white/30 hover:scale-105 transition-all duration-300">
                  <h3 className="text-gray-700 text-xs sm:text-sm font-semibold truncate">{pair}</h3>
                  <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-black mt-1">${price.toFixed(2)}</p>
                </div>
              ))
            ) : (
              <div className="col-span-2 sm:col-span-4 text-center py-6 sm:py-8">
                <p className="text-gray-700 text-sm sm:text-base">Cargando precios...</p>
              </div>
            )}
          </div>
        </div>

        {/* Mis Wallets */}
        <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-black mb-3 sm:mb-4 flex items-center gap-2">
            <span className="w-1 h-5 sm:h-6 bg-yellow-500 rounded-full"></span>
            Mis Wallets
          </h2>
          
          {wallets.length === 0 ? (
            <div className="text-center py-8 sm:py-12 backdrop-blur-sm bg-white/20 rounded-xl border-2 border-black/20">
              <p className="text-gray-700 text-sm sm:text-base mb-4">No tienes wallets. ¡Crea una!</p>
              <button onClick={goToCreateWallet} className="backdrop-blur-md bg-white/30 hover:bg-white/50 text-black font-bold py-2 px-4 sm:px-6 rounded-lg border-2 border-black/20 transition-all duration-300 shadow-md text-sm sm:text-base hover:scale-105 transform">
                + Añadir Wallet
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {wallets.map((wallet) => (
                <div key={wallet.id} className="backdrop-blur-sm bg-white/20 border-2 border-black/20 rounded-xl p-4 sm:p-5 hover:bg-white/30 hover:scale-105 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2 sm:mb-3">
                    <h3 className="text-sm sm:text-base md:text-lg font-semibold text-black truncate max-w-[120px] sm:max-w-[200px]">
                      {wallet.name}
                    </h3>
                    <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold border-2 border-black/20 ${
                      wallet.type === 'FIAT' 
                        ? 'bg-green-500/20 text-green-800' 
                        : 'bg-yellow-500/20 text-yellow-800'
                    }`}>
                      {wallet.type}
                    </span>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                    <span className="text-gray-600 text-xs sm:text-sm">{wallet.currency}</span>
                    <span className="text-lg sm:text-xl md:text-2xl font-bold text-black">
                      {wallet.balance.toFixed(2)} {wallet.currency}
                    </span>
                  </div>
                  
                  {wallet.type === 'CRYPTO' && prices && prices[`${wallet.currency}-USD`] && (
                    <div className="text-right mt-2">
                      <span className="text-gray-600 text-xs sm:text-sm">
                        ≈ ${(wallet.balance * prices[`${wallet.currency}-USD`]).toFixed(2)} USD
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;