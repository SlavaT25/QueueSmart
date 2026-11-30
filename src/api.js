const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('queuesmart.user') || 'null'); } catch { return null; }
}
export function setCurrentUser(user) { localStorage.setItem('queuesmart.user', JSON.stringify(user)); }
export async function api(path, options = {}) {
  const user = getCurrentUser();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(user?.id ? { 'X-User-Id': user.id } : {}), ...options.headers },
  });
  const payload = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(payload.error || 'Request failed.');
  return payload;
}
export async function downloadCsv(path, filename) {
  const user = getCurrentUser();
  const response = await fetch(`${API_BASE}${path}`, { headers: user?.id ? { 'X-User-Id': user.id } : {} });
  if (!response.ok) {
    let message = 'Could not download the report.';
    try { message = (await response.json()).error || message; } catch { /* keep fallback message */ }
    throw new Error(message);
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const query = (params) => new URLSearchParams(params).toString();
