import { BASE_URL } from './config';
import { getToken, removeToken } from './storage';

// Callback global para manejar cuando la sesión expire (401)
let sessionExpiredHandler = null;

export const setSessionExpiredHandler = (handler) => {
  sessionExpiredHandler = handler;
};

export async function request(endpoint, options = {}) {
  const { allowEmpty = false, ...requestOptions } = options;
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}/index.php?url=${endpoint}`;

  const token = await getToken();

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(requestOptions.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...requestOptions,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);

    // Si el backend responde con 401 (Token vencido o inválido)
    if (response.status === 401) {
      await removeToken();
      if (sessionExpiredHandler) {
        sessionExpiredHandler(); // Dispara la notificación y el cierre de sesión en el navegador/app
      }
      const error = new Error('Tu sesión ha expirado.');
      error.status = 401;
      throw error;
    }

    const text = (await response.text()).trim();
    if (!text && response.ok && (allowEmpty || response.status === 204)) return null;

    let json;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      const error = new Error(`El servidor devolvió una respuesta no válida (HTTP ${response.status}).`);
      error.status = response.status;
      throw error;
    }

    if (!response.ok || !text) {
      const detail = Array.isArray(json) ? json[0] : json;
      const error = new Error(detail?.message || detail?.msj || (!text ? 'El servidor devolvió una respuesta vacía.' : `No se pudo completar la petición (HTTP ${response.status}).`));
      error.status = response.status;
      throw error;
    }
    return json;
  } catch (error) {
    console.error(`Error en la petición [${endpoint}]:`, error);
    throw error;
  }
}
