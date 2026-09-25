// Parent setup is stored only on this device — never sent to the school's servers.
const KEY = 'nahs-bus-profile-v1';

export function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export const saveProfile = (p) => localStorage.setItem(KEY, JSON.stringify(p));
export const clearProfile = () => localStorage.removeItem(KEY);