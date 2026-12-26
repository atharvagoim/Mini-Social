const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

/** Small fetch wrapper: adds the token, parses JSON and throws readable errors. */
async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired token logs the user out everywhere.
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  demo: () => request('/auth/demo', { method: 'POST' }),
  me: () => request('/auth/me'),
  setAvatar: (form) => request('/auth/me/avatar', { method: 'PUT', body: form }),
  removeAvatar: () => request('/auth/me/avatar', { method: 'DELETE' }),
  /** `query` is a query string such as "scope=following" or "author=maya". */
  feed: (query, cursor) => request(`/posts?limit=10${query ? `&${query}` : ''}${cursor ? `&cursor=${cursor}` : ''}`),
  profile: (username) => request(`/users/${encodeURIComponent(username)}`),
  setFollow: (username, following) =>
    request(`/users/${encodeURIComponent(username)}/follow`, { method: 'PUT', body: { following } }),
  post: (id) => request(`/posts/${encodeURIComponent(id)}`),
  share: (id) => request(`/posts/${id}/share`, { method: 'POST' }),
  report: (id, reason) => request(`/posts/${id}/report`, { method: 'POST', body: { reason } }),
  createPost: (form) => request('/posts', { method: 'POST', body: form }),
  setLike: (id, liked) => request(`/posts/${id}/like`, { method: 'PUT', body: { liked } }),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),
};
