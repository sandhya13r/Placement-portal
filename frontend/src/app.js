const { createApp, defineComponent } = Vue;
const { createRouter, createWebHistory } = VueRouter;

const routes = [
  // Auth
  { path: '/', name: 'Login', component: Login, meta: { guest: true } },
  { path: '/register/student', name: 'RegisterStudent', component: RegisterStudent, meta: { guest: true } },
  { path: '/register/company', name: 'RegisterCompany', component: RegisterCompany, meta: { guest: true } },

  // Admin
  {
    path: '/admin', component: Layout, meta: { requiresAuth: true, role: 'admin' },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'AdminDashboard', component: AdminDashboard },
      { path: 'companies', name: 'AdminCompanies', component: AdminCompanies },
      { path: 'students', name: 'AdminStudents', component: AdminStudents },
      { path: 'drives', name: 'AdminDrives', component: AdminDrives },
      { path: 'applications', name: 'AdminApplications', component: AdminApplications },
    ]
  },

  // Company
  {
    path: '/company', component: Layout, meta: { requiresAuth: true, role: 'company' },
    children: [
      { path: '', redirect: '/company/dashboard' },
      { path: 'dashboard', name: 'CompanyDashboard', component: CompanyDashboard },
      { path: 'drives', name: 'CompanyDrives', component: CompanyDrives },
      { path: 'applications', name: 'CompanyApplications', component: CompanyApplications },
      { path: 'profile', name: 'CompanyProfile', component: CompanyProfile },
    ]
  },

  // Student
  {
    path: '/student', component: Layout, meta: { requiresAuth: true, role: 'student' },
    children: [
      { path: '', redirect: '/student/dashboard' },
      { path: 'dashboard', name: 'StudentDashboard', component: StudentDashboard },
      { path: 'drives', name: 'StudentDrives', component: StudentDrives },
      { path: 'applications', name: 'StudentApplications', component: StudentApplications },
      { path: 'profile', name: 'StudentProfile', component: StudentProfile },
    ]
  },

  { path: '/:pathMatch(.*)*', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation guards
router.beforeEach((to, from, next) => {
  const loggedIn = store.isLoggedIn;
  const role = store.role;

  if (to.meta.requiresAuth && !loggedIn) return next({ name: 'Login' });
  if (to.meta.guest && loggedIn) {
    if (role === 'admin') return next({ name: 'AdminDashboard' });
    if (role === 'company') return next({ name: 'CompanyDashboard' });
    return next({ name: 'StudentDashboard' });
  }
  if (to.meta.role && role !== to.meta.role) {
    if (role === 'admin') return next({ name: 'AdminDashboard' });
    if (role === 'company') return next({ name: 'CompanyDashboard' });
    if (role === 'student') return next({ name: 'StudentDashboard' });
    return next({ name: 'Login' });
  }
  next();
});

// Add btn-xs style
const style = document.createElement('style');
style.textContent = `.btn-xs { padding: .2rem .5rem; font-size: .78rem; border-radius: 5px; }`;
document.head.appendChild(style);

const app = createApp({ template: '<router-view/>' });
app.use(router);
app.mount('#app');
