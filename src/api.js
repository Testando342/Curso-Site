const TOKEN_KEY = 'iam_student_token';
const ADMIN_TOKEN_KEY = 'iam_admin_token';

export function getStudentToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setStudentToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}
export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request(path, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, {
    ...options,
    headers
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    if (res.ok) {
      throw new Error(
        'O servidor respondeu com HTML em vez da API JSON. No Render, certifique-se de usar "Web Service" (npm start) e não "Static Site".'
      );
    }
    throw new Error(`Erro HTTP ${res.status} ao acessar ${path}`);
  }

  if (!res.ok) {
    throw new Error(data?.error || `Erro HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  bootstrap: () => request('/api/bootstrap'),
  preregister: (body) => request('/api/preregister', { method: 'POST', body: JSON.stringify(body) }),
  resend2fa: (pendingId) =>
    request('/api/resend-2fa', { method: 'POST', body: JSON.stringify({ pendingId }) }),
  verify2fa: (pendingId, code) =>
    request('/api/verify-2fa', { method: 'POST', body: JSON.stringify({ pendingId, code }) }),
  login: (login, password) =>
    request('/api/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  me: () => request('/api/me', {}, getStudentToken()),
  updateMe: (body) =>
    request('/api/me', { method: 'PUT', body: JSON.stringify(body) }, getStudentToken()),
  submitQuiz: (moduleId, answers) =>
    request(
      `/api/quiz/${encodeURIComponent(moduleId)}`,
      { method: 'POST', body: JSON.stringify({ answers }) },
      getStudentToken()
    ),
  verifyCertificate: (code) => request(`/api/certificate/${encodeURIComponent(code)}`),
  adminLogin: (username, password) =>
    request('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  adminDashboard: () => request('/api/admin/dashboard', {}, getAdminToken()),
  adminSaveModules: (modules) =>
    request('/api/admin/modules', { method: 'PUT', body: JSON.stringify({ modules }) }, getAdminToken()),
  adminSaveSettings: (settings) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings }) }, getAdminToken())
};
