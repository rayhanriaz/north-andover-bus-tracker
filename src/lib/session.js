// Login session persistence for the parent app.
// "Remember me" keeps the session until the user signs out; without it, a
// return to the app more than 30 minutes after leaving shows the login page.
const REMEMBER_KEY = 'nora_remember_login';
const ACTIVE_KEY = 'nora_last_active';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;

export const getRememberChoice = () => localStorage.getItem(REMEMBER_KEY) === '1';

export const setRememberChoice = (remember) => {
  localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
  if (!remember) localStorage.setItem(ACTIVE_KEY, String(Date.now()));
};

export const isRemembered = () => localStorage.getItem(REMEMBER_KEY) !== '0';

export const markLastActive = () => localStorage.setItem(ACTIVE_KEY, String(Date.now()));

export const isLoginExpired = () => {
  if (isRemembered()) return false;
  const last = Number(localStorage.getItem(ACTIVE_KEY) || 0);
  return last > 0 && Date.now() - last > IDLE_TIMEOUT_MS;
};