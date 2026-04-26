const Layout = {
  template: `
  <div style="display:flex">
    <!-- Sidebar -->
    <nav class="sidebar" :class="{open: sidebarOpen}">
      <div class="brand">
        <i class="bi bi-mortarboard-fill me-2"></i>PlacementPortal
      </div>
      <div class="role-badge text-uppercase">{{ store.role }}</div>

      <!-- Admin Nav -->
      <ul v-if="store.isAdmin" class="nav flex-column mt-2">
        <li><a class="nav-link" :class="{active: $route.name==='AdminDashboard'}" @click="go('AdminDashboard')"><i class="bi bi-grid"></i>Dashboard</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='AdminCompanies'}" @click="go('AdminCompanies')"><i class="bi bi-building"></i>Companies</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='AdminStudents'}" @click="go('AdminStudents')"><i class="bi bi-people"></i>Students</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='AdminDrives'}" @click="go('AdminDrives')"><i class="bi bi-briefcase"></i>Drives</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='AdminApplications'}" @click="go('AdminApplications')"><i class="bi bi-file-earmark-text"></i>Applications</a></li>
      </ul>

      <!-- Company Nav -->
      <ul v-if="store.isCompany" class="nav flex-column mt-2">
        <li><a class="nav-link" :class="{active: $route.name==='CompanyDashboard'}" @click="go('CompanyDashboard')"><i class="bi bi-grid"></i>Dashboard</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='CompanyDrives'}" @click="go('CompanyDrives')"><i class="bi bi-briefcase"></i>My Drives</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='CompanyApplications'}" @click="go('CompanyApplications')"><i class="bi bi-file-earmark-text"></i>Applications</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='CompanyProfile'}" @click="go('CompanyProfile')"><i class="bi bi-building-gear"></i>Company Profile</a></li>
      </ul>

      <!-- Student Nav -->
      <ul v-if="store.isStudent" class="nav flex-column mt-2">
        <li><a class="nav-link" :class="{active: $route.name==='StudentDashboard'}" @click="go('StudentDashboard')"><i class="bi bi-grid"></i>Dashboard</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='StudentDrives'}" @click="go('StudentDrives')"><i class="bi bi-briefcase"></i>Browse Drives</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='StudentApplications'}" @click="go('StudentApplications')"><i class="bi bi-file-earmark-check"></i>My Applications</a></li>
        <li><a class="nav-link" :class="{active: $route.name==='StudentProfile'}" @click="go('StudentProfile')"><i class="bi bi-person-gear"></i>My Profile</a></li>
      </ul>

      <div style="position:absolute;bottom:20px;width:100%;padding:0 8px">
        <a class="nav-link text-danger" @click="logout" style="cursor:pointer">
          <i class="bi bi-box-arrow-left"></i>Logout
        </a>
      </div>
    </nav>

    <!-- Main -->
    <div class="main-content w-100">
      <div class="topbar">
        <div class="d-flex align-items-center gap-3">
          <button class="btn btn-sm btn-outline-secondary d-md-none" @click="sidebarOpen=!sidebarOpen">
            <i class="bi bi-list"></i>
          </button>
          <span class="fw-semibold text-muted" style="font-size:.9rem">{{ pageTitle }}</span>
        </div>
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-person-circle" style="font-size:1.3rem;color:#6c757d"></i>
          <span style="font-size:.9rem;color:#333">{{ store.user?.email }}</span>
        </div>
      </div>
      <router-view></router-view>
    </div>
  </div>
  `,
  data() {
    return { store, sidebarOpen: false };
  },
  computed: {
    pageTitle() {
      const map = {
        AdminDashboard: 'Dashboard', AdminCompanies: 'Manage Companies',
        AdminStudents: 'Manage Students', AdminDrives: 'Manage Drives',
        AdminApplications: 'All Applications', CompanyDashboard: 'Dashboard',
        CompanyDrives: 'My Drives', CompanyApplications: 'Applications',
        CompanyProfile: 'Company Profile', StudentDashboard: 'Dashboard',
        StudentDrives: 'Browse Drives', StudentApplications: 'My Applications',
        StudentProfile: 'My Profile'
      };
      return map[this.$route.name] || 'Placement Portal';
    }
  },
  methods: {
    go(name) { this.$router.push({ name }); this.sidebarOpen = false; },
    logout() { store.logout(); this.$router.push({ name: 'Login' }); }
  }
};
