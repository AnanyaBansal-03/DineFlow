// Remembers who is logged in, so a returning visitor doesn't have to log in again.
const TOKEN_KEY = "accessToken";
const USER_KEY = "dineflow_user";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);

export const saveUser = ({ _id, name, email, phone, role }) =>
  localStorage.setItem(USER_KEY, JSON.stringify({ _id, name, email, phone, role }));

export const loadUser = () => {
  if (!getToken()) return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
