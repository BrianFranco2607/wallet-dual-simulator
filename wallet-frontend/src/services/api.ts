import axios from 'axios';

// 👇 USA LA VARIABLE DE ENTORNO, Y SI NO EXISTE, USA LA IP DIRECTAMENTE
const API_URL = import.meta.env.VITE_API_URL || 'http://192.168.40.32:3000';


export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Log de todas las peticiones
api.interceptors.request.use((config) => {
  console.log('📡 Petición API:', config.method?.toUpperCase(), config.url);
  console.log('🌐 Conectando a:', API_URL);
  const accessToken = localStorage.getItem('accessToken');
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Variables para refresh token
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Programar renovación automática
const scheduleTokenRefresh = (expiresIn: number) => {
  const refreshTime = (expiresIn - 300) * 1000;
  
  setTimeout(async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) return;

      const response = await axios.post(`${API_URL}/users/refresh`, {
        refreshToken
      });

      localStorage.setItem('accessToken', response.data.accessToken);
      scheduleTokenRefresh(response.data.expiresIn);
      console.log('🔄 Token renovado automáticamente');
    } catch (error) {
      console.error('Error renovando token:', error);
    }
  }, refreshTime);
};

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('❌ Error en petición:', error.message);
    
    if (error.code === 'ECONNABORTED') {
      console.error('⏰ Timeout en la petición');
      return Promise.reject(error);
    }

    const originalRequest = error.config;

    if (!error.response) {
      console.error('🔌 Error de red - Servidor no disponible');
      return Promise.reject(error);
    }

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (error.response?.data?.code === '2FA_REQUIRED') {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch(err => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) throw new Error('No refresh token');

      const response = await axios.post(`${API_URL}/users/refresh`, {
        refreshToken
      });

      const { accessToken, expiresIn } = response.data;

      localStorage.setItem('accessToken', accessToken);
      scheduleTokenRefresh(expiresIn);

      api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      processQueue(null, accessToken);
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

// ==================== AUTH ====================
export const login = async (email: string, password: string, twoFactorToken?: string) => {
  const response = await api.post('/users/login', {
    email,
    password,
    twoFactorToken
  });

  const { accessToken, refreshToken, expiresIn } = response.data;
  
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  
  if (expiresIn) {
    scheduleTokenRefresh(expiresIn);
  }

  return response.data;
};

export const logout = async () => {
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

export const getProfile = async () => {
  const response = await api.get('/users/me');
  return response.data;
};

// ==================== CONTRATOS ====================
export const createContract = async (data: any) => {
  const response = await api.post('/contracts', data);
  return response.data;
};

export const getContracts = async () => {
  const response = await api.get('/contracts');
  return response.data;
};

export const getContract = async (id: number) => {
  const response = await api.get(`/contracts/${id}`);
  return response.data;
};

export const acceptContract = async (id: number) => {
  const response = await api.post(`/contracts/${id}/accept`);
  return response.data;
};

export const completeContract = async (id: number) => {
  const response = await api.post(`/contracts/${id}/complete`);
  return response.data;
};

// ==================== INVITACIONES ====================
export const createInvitation = async (data: any) => {
  const response = await api.post('/invitations', data);
  return response.data;
};

export const getInvitations = async () => {
  const response = await api.get('/invitations');
  return response.data;
};

export const acceptInvitation = async (token: string) => {
  const response = await api.post('/invitations/accept', { token });
  return response.data;
};

// ==================== MÉTODOS DE PAGO ====================
export const addBankAccount = async (data: any) => {
  const response = await api.post('/payment-methods/bank', data);
  return response.data;
};

export const getBankAccounts = async () => {
  const response = await api.get('/payment-methods/bank');
  return response.data;
};

export const deleteBankAccount = async (id: number) => {
  const response = await api.delete(`/payment-methods/bank/${id}`);
  return response.data;
};

export const addDigitalWallet = async (data: any) => {
  const response = await api.post('/payment-methods/digital', data);
  return response.data;
};

export const getDigitalWallets = async () => {
  const response = await api.get('/payment-methods/digital');
  return response.data;
};

export const addCryptoWallet = async (data: any) => {
  const response = await api.post('/payment-methods/crypto', data);
  return response.data;
};

export const getCryptoWallets = async () => {
  const response = await api.get('/payment-methods/crypto');
  return response.data;
};

export default api;