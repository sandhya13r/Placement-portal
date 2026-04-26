const CompanyApplications = {
  template: `
  <div>
    <div class="card mb-3">
      <div class="card-body d-flex gap-2 flex-wrap align-items-center">
        <select v-model="driveFilter" class="form-select" style="max-width:280px" @change="load">
          <option value="">All Drives</option>
          <option v-for="d in drives" :value="d.id">{{ d.job_title }}</option>
        </select>
        <select v-model="statusFilter" class="form-select" style="max-width:160px" @change="load">
          <option value="">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>
    <div class="card">
      <div class="card-header fw-semibold">Applications ({{ apps.length }})</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>Student</th><th>Drive</th><th>CGPA</th><th>Branch</th><th>Applied</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <tr v-if="apps.length===0"><td colspan="7" class="text-center text-muted py-4">No applications found</td></tr>
              <tr v-for="a in apps" :key="a.id">
                <td>
                  <div class="fw-semibold">{{ a.student_name }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ a.student_email }}</div>
                </td>
                <td style="font-size:.85rem">{{ a.drive_title }}</td>
                <td><span class="fw-semibold" :style="{color:a.student_cgpa>=8?'#198754':a.student_cgpa>=6?'#fd7e14':'#dc3545'}">{{ a.student_cgpa }}</span></td>
                <td style="font-size:.82rem">{{ a.student_branch }}</td>
                <td style="font-size:.82rem">{{ formatDate(a.applied_at) }}</td>
                <td><span class="badge rounded-pill" :class="statusBadgeClass(a.status)">{{ a.status }}</span></td>
                <td>
                  <select class="form-select form-select-sm" style="min-width:130px" :value="a.status" @change="updateStatus(a.id,$event.target.value)">
                    <option value="applied">Applied</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="selected">Selected</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { apps: [], drives: [], loading: true, driveFilter: '', statusFilter: '' }; },
  async mounted() {
    const r = await api.listCompanyDrives();
    this.drives = r.data;
    if (this.$route.query.drive) this.driveFilter = parseInt(this.$route.query.drive);
    await this.load();
  },
  methods: {
    formatDate, statusBadgeClass,
    async load() {
      this.loading = true;
      try {
        if (this.driveFilter) {
          const r = await api.driveApplications(this.driveFilter, { status: this.statusFilter });
          this.apps = r.data;
        } else {
          const all = [];
          for (const d of this.drives) {
            const r = await api.driveApplications(d.id, { status: this.statusFilter });
            all.push(...r.data);
          }
          this.apps = all;
        }
      } finally { this.loading = false; }
    },
    async updateStatus(id, status) {
      await api.updateAppStatus(id, { status });
      toast(`Status updated to ${status}`);
      const a = this.apps.find(x => x.id === id);
      if (a) a.status = status;
    }
  }
};

// CompanyProfile is defined in its own file: CompanyProfile.js
