const StudentApplications = {
  template: `
  <div>
    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-outline-success" @click="exportCSV" :disabled="exporting">
        <span v-if="exporting" class="spinner-border spinner-border-sm me-1"></span>
        <i v-else class="bi bi-download me-1"></i>Export to CSV
      </button>
    </div>
    <div class="card">
      <div class="card-header fw-semibold">My Applications ({{ apps.length }})</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else>
          <div v-if="apps.length===0" class="text-center text-muted py-5">
            <i class="bi bi-file-earmark-x" style="font-size:3rem;opacity:.3"></i>
            <p class="mt-2">No applications yet. <a href="#" @click.prevent="$router.push({name:'StudentDrives'})">Browse drives</a></p>
          </div>
          <div v-else class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>Company</th><th>Role</th><th>Package</th><th>Applied</th><th>Interview</th><th>Status</th></tr></thead>
              <tbody>
                <tr v-for="a in apps" :key="a.id">
                  <td class="fw-semibold">{{ a.company_name }}</td>
                  <td style="font-size:.88rem">{{ a.drive_title }}</td>
                  <td style="font-size:.85rem">{{ a.package_lpa ? a.package_lpa+' LPA' : '—' }}</td>
                  <td style="font-size:.82rem">{{ formatDate(a.applied_at) }}</td>
                  <td style="font-size:.82rem">{{ a.interview_date ? formatDate(a.interview_date) : '—' }}</td>
                  <td>
                    <span class="badge rounded-pill" :class="statusBadgeClass(a.status)">{{ a.status }}</span>
                    <div v-if="a.notes" class="text-muted mt-1" style="font-size:.75rem">{{ a.notes }}</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { apps: [], loading: true, exporting: false }; },
  async mounted() {
    try { const r = await api.myApplications(); this.apps = r.data; }
    finally { this.loading = false; }
  },
  methods: {
    formatDate, statusBadgeClass,
    async exportCSV() {
      this.exporting = true;
      try {
        await api.exportApplications();
        toast('Export started! You will receive an email with the CSV shortly.');
      } catch (e) { toast('Export failed', 'danger'); }
      finally { this.exporting = false; }
    }
  }
};


// StudentProfile is defined in its own file: StudentProfile.js
