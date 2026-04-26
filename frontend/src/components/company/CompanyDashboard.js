const CompanyDashboard = {
  template: `
  <div>
    <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
    <div v-else>
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3" v-for="s in statCards" :key="s.label">
          <div class="stat-card">
            <div class="d-flex align-items-start justify-content-between">
              <div>
                <div class="stat-val">{{ data[s.key] ?? 0 }}</div>
                <div class="stat-label">{{ s.label }}</div>
              </div>
              <div class="stat-icon" :style="{background:s.bg}"><i :class="s.icon" :style="{color:s.color}"></i></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span class="fw-semibold">My Placement Drives</span>
          <button class="btn btn-primary btn-sm" @click="$router.push({name:'CompanyDrives'})">
            <i class="bi bi-plus-lg me-1"></i>New Drive
          </button>
        </div>
        <div class="card-body p-0">
          <div v-if="drives.length===0" class="text-center text-muted py-4">No drives yet. Create your first placement drive!</div>
          <div v-else class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>Job Title</th><th>Status</th><th>Deadline</th><th>Applicants</th><th>Shortlisted</th><th>Selected</th></tr></thead>
              <tbody>
                <tr v-for="d in drives" :key="d.id" style="cursor:pointer" @click="$router.push({name:'CompanyApplications',query:{drive:d.id}})">
                  <td>
                    <div class="fw-semibold">{{ d.job_title }}</div>
                    <div class="text-muted" style="font-size:.78rem">{{ d.job_type }} · {{ d.package_lpa ? d.package_lpa+' LPA' : 'N/A' }}</div>
                  </td>
                  <td><span class="badge rounded-pill" :class="statusBadgeClass(d.status)">{{ d.status }}</span></td>
                  <td style="font-size:.82rem">{{ formatDate(d.application_deadline) }}</td>
                  <td><span class="badge bg-primary rounded-pill">{{ d.applicant_count }}</span></td>
                  <td><span class="badge bg-warning text-dark rounded-pill">{{ d.shortlisted }}</span></td>
                  <td><span class="badge bg-success rounded-pill">{{ d.selected }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() {
    return {
      loading: true, data: {}, drives: [],
      statCards: [
        { key: 'total_drives', label: 'Total Drives', icon: 'bi bi-briefcase-fill', bg: '#e8f0fe', color: '#1a56db' },
        { key: 'total_applicants', label: 'Total Applicants', icon: 'bi bi-people-fill', bg: '#e8f5e9', color: '#198754' },
      ]
    };
  },
  async mounted() {
    try {
      const r = await api.companyDashboard();
      this.data = r.data;
      this.drives = r.data.drives || [];
    } finally { this.loading = false; }
  },
  methods: { formatDate, statusBadgeClass }
};
