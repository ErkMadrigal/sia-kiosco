export function setSession(token, userId) {
  localStorage.setItem("token", token);
  localStorage.setItem("user_id", userId);
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user_id");
}

export function getToken() {
  return localStorage.getItem("token");
}

export function getUserId() {
  return localStorage.getItem("user_id");
}

export function isAuthenticated() {
  return !!getToken();
}
