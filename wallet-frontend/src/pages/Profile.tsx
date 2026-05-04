import { useState, useEffect } from 'react';
import { api } from '../services/api';
import fondoDashboard from '../assets/fondo-dashboard.png';

interface UserProfile {
  id: number;
  email: string;
  name: string;
  twoFactorEnabled: boolean;
}

export const Profile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [twoFactorQR, setTwoFactorQR] = useState('');
  const [twoFactorSecret, setTwoFactorSecret] = useState('');
  const [twoFactorToken, setTwoFactorToken] = useState('');
  const [step, setStep] = useState<'view' | 'setup' | 'verify'>('view');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/me');
      setProfile(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const setup2FA = async () => {
    try {
      setError('');
      const response = await api.post('/2fa/setup');
      setTwoFactorQR(response.data.qrCode);
      setTwoFactorSecret(response.data.secret);
      setStep('setup');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al configurar 2FA');
    }
  };

  const verify2FA = async () => {
    if (!twoFactorToken || twoFactorToken.length !== 6) {
      setError('Ingresa un código válido de 6 dígitos');
      return;
    }

    try {
      setError('');
      await api.post('/2fa/verify', { token: twoFactorToken });
      setSuccess('✅ 2FA activado exitosamente');
      setStep('view');
      fetchProfile(); // Actualizar perfil
      setTwoFactorToken('');
      setTwoFactorQR('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Código inválido');
    }
  };

  const disable2FA = async () => {
    if (!twoFactorToken || twoFactorToken.length !== 6) {
      setError('Ingresa tu código actual de 6 dígitos para desactivar');
      return;
    }

    try {
      setError('');
      await api.post('/2fa/disable', { token: twoFactorToken });
      setSuccess('✅ 2FA desactivado exitosamente');
      setStep('view');
      fetchProfile(); // Actualizar perfil
      setTwoFactorToken('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Código inválido');
    }
  };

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
          <p className="text-gray-800 text-lg font-semibold">Cargando perfil...</p>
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
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-6 mb-8">
            <div className="flex items-center justify-between">
              <button onClick={goBack} className="text-black hover:text-yellow-600 flex items-center gap-1 transition-colors">
                ← Volver al Dashboard
              </button>
              <h1 className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-yellow-600 text-transparent bg-clip-text">
                Mi Perfil
              </h1>
              <div className="w-16"></div>
            </div>
          </div>

          {/* Contenido del perfil */}
          <div className="backdrop-blur-md bg-white/30 border-2 border-black/20 rounded-2xl shadow-xl p-8">
            {profile && (
              <div className="space-y-6">
                {/* Información básica */}
                <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-black mb-4">Información Personal</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1">Email</label>
                      <p className="text-black text-lg">{profile.email}</p>
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-1">Nombre</label>
                      <p className="text-black text-lg">{profile.name || 'No especificado'}</p>
                    </div>
                  </div>
                </div>

                {/* Sección 2FA */}
                <div className="bg-white/20 backdrop-blur-sm border-2 border-black/20 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-black mb-4">Seguridad</h2>
                  
                  {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-800 p-3 rounded-lg text-sm mb-4">
                      {error}
                    </div>
                  )}
                  
                  {success && (
                    <div className="bg-green-500/20 border border-green-500 text-green-800 p-3 rounded-lg text-sm mb-4">
                      {success}
                    </div>
                  )}

                  {/* Estado actual 2FA */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-gray-700 font-semibold">Autenticación de dos factores (2FA)</p>
                      <p className={`text-sm ${profile.twoFactorEnabled ? 'text-green-600' : 'text-gray-500'}`}>
                        {profile.twoFactorEnabled ? '✅ Activado' : '❌ Desactivado'}
                      </p>
                    </div>
                    {!profile.twoFactorEnabled && step === 'view' && (
                      <button
                        onClick={setup2FA}
                        className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-lg transition-all duration-300"
                      >
                        Activar 2FA
                      </button>
                    )}
                  </div>

                  {/* Paso de configuración 2FA */}
                  {step === 'setup' && twoFactorQR && (
                    <div className="mt-4 space-y-4">
                      <p className="text-gray-700">Escanea este código QR con Google Authenticator:</p>
                      <div className="flex justify-center">
                        <img src={twoFactorQR} alt="2FA QR Code" className="w-48 h-48" />
                      </div>
                      <p className="text-gray-600 text-sm">O ingresa manualmente el secreto: <code className="bg-white/30 p-1 rounded">{twoFactorSecret}</code></p>
                      
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Código de 6 dígitos"
                          value={twoFactorToken}
                          onChange={(e) => setTwoFactorToken(e.target.value)}
                          className="w-full bg-white/20 border-2 border-black/20 text-black rounded-lg p-3 text-center text-2xl tracking-widest"
                          maxLength={6}
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={verify2FA}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-lg transition-all duration-300"
                          >
                            Verificar y Activar
                          </button>
                          <button
                            onClick={() => setStep('view')}
                            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 rounded-lg transition-all duration-300"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Desactivar 2FA */}
                  {profile.twoFactorEnabled && step === 'view' && (
                    <div className="mt-4">
                      <button
                        onClick={() => setStep('verify')}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300"
                      >
                        Desactivar 2FA
                      </button>
                    </div>
                  )}

                  {/* Confirmar desactivación */}
                  {step === 'verify' && (
                    <div className="mt-4 space-y-3">
                      <p className="text-gray-700">Ingresa tu código actual para desactivar 2FA:</p>
                      <input
                        type="text"
                        placeholder="Código de 6 dígitos"
                        value={twoFactorToken}
                        onChange={(e) => setTwoFactorToken(e.target.value)}
                        className="w-full bg-white/20 border-2 border-black/20 text-black rounded-lg p-3 text-center text-2xl tracking-widest"
                        maxLength={6}
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={disable2FA}
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-lg transition-all duration-300"
                        >
                          Confirmar desactivación
                        </button>
                        <button
                          onClick={() => {
                            setStep('view');
                            setTwoFactorToken('');
                            setError('');
                          }}
                          className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 rounded-lg transition-all duration-300"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;