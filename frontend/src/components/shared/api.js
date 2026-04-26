const api = {
  // Auth
  login: (data) => axios.post('/api/auth/login', data),
  registerStudent: (data) => axios.post('/api/auth/register/student', data),
  registerCompany: (data) => axios.post('/api/auth/register/company', data),
  getMe: () => axios.get('/api/auth/me'),
  changePassword: (data) => axios.put('/api/auth/change-password', data),

  // Admin
  adminDashboard: () => axios.get('/api/admin/dashboard'),
  adminStats: () => axios.get('/api/admin/stats/monthly'),
  listCompanies: (params) => axios.get('/api/admin/companies', { params }),
  approveCompany: (id, action) => axios.put(`/api/admin/companies/${id}/approve`, { action }),
  blacklistCompany: (id, val) => axios.put(`/api/admin/companies/${id}/blacklist`, { blacklisted: val }),
  getCompanyDetail: (id) => axios.get(`/api/admin/companies/${id}`),
  listStudentsAdmin: (params) => axios.get('/api/admin/students', { params }),
  blacklistStudent: (id, val) => axios.put(`/api/admin/students/${id}/blacklist`, { blacklisted: val }),
  getStudentDetail: (id) => axios.get(`/api/admin/students/${id}`),
  listDrivesAdmin: (params) => axios.get('/api/admin/drives', { params }),
  approveDrive: (id, action) => axios.put(`/api/admin/drives/${id}/approve`, { action }),
  listApplicationsAdmin: () => axios.get('/api/admin/applications'),

  // Company
  companyProfile: () => axios.get('/api/company/profile'),
  updateCompanyProfile: (data) => axios.put('/api/company/profile', data),
  companyDashboard: () => axios.get('/api/company/dashboard'),
  createDrive: (data) => axios.post('/api/company/drives', data),
  listCompanyDrives: () => axios.get('/api/company/drives'),
  updateDrive: (id, data) => axios.put(`/api/company/drives/${id}`, data),
  closeDrive: (id) => axios.put(`/api/company/drives/${id}/close`),
  driveApplications: (id, params) => axios.get(`/api/company/drives/${id}/applications`, { params }),
  updateAppStatus: (id, data) => axios.put(`/api/company/applications/${id}/status`, data),

  // Student
  studentProfile: () => axios.get('/api/student/profile'),
  updateStudentProfile: (data) => axios.put('/api/student/profile', data),
  studentDashboard: () => axios.get('/api/student/dashboard'),
  listDrivesStudent: (params) => axios.get('/api/student/drives', { params }),
  applyDrive: (id) => axios.post(`/api/student/drives/${id}/apply`),
  myApplications: () => axios.get('/api/student/applications'),
  exportApplications: () => axios.get('/api/student/applications/export'),
  placementHistory: () => axios.get('/api/student/history'),
  uploadResume: (formData) => axios.post('/api/student/resume', formData),
};

// Utility helpers
function statusBadgeClass(status) {
  const map = {
    pending: 'status-pending', approved: 'status-approved', rejected: 'status-rejected',
    applied: 'status-applied', shortlisted: 'status-shortlisted',
    selected: 'status-selected', closed: 'status-closed'
  };
  return map[status] || 'bg-secondary text-white';
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
  el.style.cssText = 'z-index:9999;min-width:260px;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,.12)';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
