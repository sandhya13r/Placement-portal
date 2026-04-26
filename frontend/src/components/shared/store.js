// store.js — loads after axios (see index.html script order)
const store = Vue.reactive({
  token: localStorage.getItem('ppa_token') || null,
  user: JSON.parse(localStorage.getItem('ppa_user') || 'null'),
  profile: JSON.parse(localStorage.getItem('ppa_profile') || 'null'),

  get isLoggedIn() { return !!this.token; },
  get role() { return this.user?.role || null; },
  get isAdmin() { return this.role === 'admin'; },
  get isCompany() { return this.role === 'company'; },
  get isStudent() { return this.role === 'student'; },

  login(token, user, profile) {
    this.token = token;
    this.user = user;
    this.profile = profile;
    localStorage.setItem('ppa_token', token);
    localStorage.setItem('ppa_user', JSON.stringify(user));
    localStorage.setItem('ppa_profile', JSON.stringify(profile));
    // Set axios header immediately on login
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  },

  logout() {
    this.token = null;
    this.user = null;
    this.profile = null;
    localStorage.removeItem('ppa_token');
    localStorage.removeItem('ppa_user');
    localStorage.removeItem('ppa_profile');
    delete axios.defaults.headers.common['Authorization'];
  },

  updateProfile(profile) {
    this.profile = profile;
    localStorage.setItem('ppa_profile', JSON.stringify(profile));
  }
});

// Restore token into axios on every page load
(function restoreAuth() {
  const token = localStorage.getItem('ppa_token');
  if (token) {
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  }
})();

// Global axios config
axios.defaults.baseURL = window.location.origin;

// Auto-logout on 401
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      store.logout();
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);
