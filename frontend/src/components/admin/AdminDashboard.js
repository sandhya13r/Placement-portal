const AdminDashboard = {
  template: `
  <div>
    <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
    <div v-else>
      <!-- Stat cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3" v-for="s in statCards" :key="s.label">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between">
              <div>
                <div class="stat-val">{{ stats[s.key] ?? 0 }}</div>
                <div class="stat-label">{{ s.label }}</div>
              </div>
              <div class="stat-icon" :style="{background: s.bg}">
                <i :class="s.icon" :style="{color: s.color}"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <!-- Pending Companies -->
        <div class="col-md-6">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span class="fw-semibold">Pending Company Approvals</span>
              <span class="badge bg-warning text-dark">{{ pendingCompanies.length }}</span>
            </div>
            <div class="card-body p-0">
              <div v-if="pendingCompanies.length === 0" class="text-center text-muted py-4">No pending approvals</div>
              <div v-for="c in pendingCompanies" :key="c.id" class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                <div>
                  <div class="fw-semibold" style="font-size:.9rem">{{ c.company_name }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ c.email }} · {{ c.industry || 'N/A' }}</div>
                </div>
                <div class="d-flex gap-2">
                  <button class="btn btn-sm btn-success" @click="approveCompany(c.id,'approved')">Approve</button>
                  <button class="btn btn-sm btn-outline-danger" @click="approveCompany(c.id,'rejected')">Reject</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pending Drives -->
        <div class="col-md-6">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span class="fw-semibold">Pending Drive Approvals</span>
              <span class="badge bg-warning text-dark">{{ pendingDrives.length }}</span>
            </div>
            <div class="card-body p-0">
              <div v-if="pendingDrives.length === 0" class="text-center text-muted py-4">No pending drives</div>
              <div v-for="d in pendingDrives" :key="d.id" class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                <div>
                  <div class="fw-semibold" style="font-size:.9rem">{{ d.job_title }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ d.company_name }} · Deadline: {{ formatDate(d.application_deadline) }}</div>
                </div>
                <div class="d-flex gap-2">
                  <button class="btn btn-sm btn-success" @click="approveDrive(d.id,'approved')">Approve</button>
                  <button class="btn btn-sm btn-outline-danger" @click="approveDrive(d.id,'rejected')">Reject</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Monthly Stats -->
        <div class="col-12">
          <div class="card">
            <div class="card-header"><span class="fw-semibold">This Month's Activity</span></div>
            <div class="card-body d-flex gap-4 flex-wrap">
              <div class="text-center px-4">
                <div style="font-size:2rem;font-weight:700;color:#1a56db">{{ monthly.drives_this_month ?? 0 }}</div>
                <div class="text-muted" style="font-size:.82rem">Drives Created</div>
              </div>
              <div class="text-center px-4">
                <div style="font-size:2rem;font-weight:700;color:#198754">{{ monthly.applications_this_month ?? 0 }}</div>
                <div class="text-muted" style="font-size:.82rem">Applications</div>
              </div>
              <div class="text-center px-4">
                <div style="font-size:2rem;font-weight:700;color:#fd7e14">{{ monthly.selected_this_month ?? 0 }}</div>
                <div class="text-muted" style="font-size:.82rem">Selected Students</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() {
    return {
      loading: true, stats: {}, monthly: {},
      pendingCompanies: [], pendingDrives: [],
      statCards: [
        { key:'total_students', label:'Total Students', icon:'bi bi-people-fill', bg:'#e8f0fe', color:'#1a56db' },
        { key:'total_companies', label:'Companies', icon:'bi bi-building-fill', bg:'#e8f5e9', color:'#198754' },
        { key:'total_drives', label:'Drives', icon:'bi bi-briefcase-fill', bg:'#fff3e0', color:'#fd7e14' },
        { key:'selected_students', label:'Placed Students', icon:'bi bi-award-fill', bg:'#fce4ec', color:'#dc3545' },
      ]
    };
  },
  async mounted() {
    try {
      const [dash, monthly, companies, drives] = await Promise.all([
        api.adminDashboard(), api.adminStats(),
        api.listCompanies({ status: 'pending' }),
        api.listDrivesAdmin({ status: 'pending' })
      ]);
      this.stats = dash.data;
      this.monthly = monthly.data;
      this.pendingCompanies = companies.data;
      this.pendingDrives = drives.data;
    } finally { this.loading = false; }
  },
  methods: {
    formatDate,
    async approveCompany(id, action) {
      await api.approveCompany(id, action);
      this.pendingCompanies = this.pendingCompanies.filter(c => c.id !== id);
      toast(`Company ${action}`);
    },
    async approveDrive(id, action) {
      await api.approveDrive(id, action);
      this.pendingDrives = this.pendingDrives.filter(d => d.id !== id);
      toast(`Drive ${action}`);
    }
  }
};
