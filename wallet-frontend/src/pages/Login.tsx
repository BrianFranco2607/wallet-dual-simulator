import React, { useState, useEffect } from 'react';
import { login } from '../services/api';
import panteraImg from '../assets/pantera.png';
import panteraMobileImg from '../assets/pantera-mobile.jpg';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [step, setStep] = useState<'login' | '2fa'>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(panteraImg);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    setBackgroundImage(isMobile ? panteraMobileImg : panteraImg);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await login(email, password);
      
      if (response.code === '2FA_REQUIRED') {
        setStep('2fa');
        setLoading(false);
        return;
      }

      window.location.href = '/dashboard';
    } catch (err: any) {
      if (err.response?.status === 401 && err.response?.data?.message === '2FA token required') {
        setStep('2fa');
        setLoading(false);
        return;
      }
      setError(err.response?.data?.message || 'Error al iniciar sesión');
      setLoading(false);
    }
  };

  const handle2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await login(email, password, twoFactorToken);
      
      if (response.code === '2FA_REQUIRED') {
        setStep('2fa');
        setLoading(false);
        return;
      }

      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Código 2FA inválido');
      setLoading(false);
    }
  };

  if (step === '2fa') {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4 relative"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/60"></div>
        
        <div className="relative z-10 w-full max-w-md">
          <div className="bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
            <h1 className="text-4xl sm:text-5xl font-black text-center mb-8 bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text animate-pulse drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] break-words px-2">
              SUPERWALLET
            </h1>
            
            <form onSubmit={handle2FA} className="space-y-6">
              <h2 className="text-xl text-center text-gray-300">Verificación 2FA</h2>
              <p className="text-gray-400 text-sm text-center">
                Ingresa el código de Google Authenticator
              </p>
              
              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-500 p-3 rounded-lg text-sm backdrop-blur-sm">
                  {error}
                </div>
              )}
              
              <input
                type="text"
                placeholder="Código de 6 dígitos"
                value={twoFactorToken}
                onChange={(e) => setTwoFactorToken(e.target.value)}
                className="w-full bg-white/10 border border-white/20 text-white rounded-lg p-3 text-center text-2xl tracking-widest focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all backdrop-blur-sm"
                maxLength={6}
                autoFocus
                required
                disabled={loading}
              />
              
              <button 
                type="submit" 
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? 'Verificando...' : 'Verificar'}
              </button>
              
              <button 
                type="button" 
                onClick={() => {
                  setStep('login');
                  setTwoFactorToken('');
                  setError('');
                }} 
                className="text-yellow-500 hover:text-yellow-400 text-sm block mx-auto transition-colors"
                disabled={loading}
              >
                ← Volver al login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/60"></div>
      
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-4xl sm:text-5xl font-black text-center mb-8 bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text animate-pulse drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] break-words px-2">
            SUPERWALLET
          </h1>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <h2 className="text-xl text-center text-gray-300">Iniciar Sesión</h2>
            
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-500 p-3 rounded-lg text-sm backdrop-blur-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-gray-300 text-sm mb-2">Email</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/10 border border-white/20 text-white rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all backdrop-blur-sm"
                required
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm mb-2">Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/10 border border-white/20 text-white rounded-lg p-3 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none transition-all backdrop-blur-sm"
                required
                disabled={loading}
              />
            </div>
            
            <button 
              type="submit" 
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Procesando...' : 'Continuar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;