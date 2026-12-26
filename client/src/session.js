export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const KEY = 'chat-app-session';

export const getSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};
export const saveSession = (session) => sessionStorage.setItem(KEY, JSON.stringify(session));
export const clearSession = () => sessionStorage.removeItem(KEY);

export async function post(path, body) {
  let res;
  try {
    res = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Le serveur ne répond pas. Réessayez dans un instant.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Une erreur est survenue.');
  return data;
}
