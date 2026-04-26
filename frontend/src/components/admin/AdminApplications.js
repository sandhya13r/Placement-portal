// AdminApplications component — renders all applications across all drives for the admin
const AdminApplications = {
  template: `
  <div>
    <div class="card mb-3">
      <div class="card-body d-flex gap-2 flex-wrap align-items-center">
        <select v-model="statusFilter" class="form-select" style="max-width:160px" @change="applyFilter">
          <option value="">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="selected">Selected</option>
          <option value="rejected">Rejected</option>
        </select>
        <input v-model="search" class="form-control" style="max-width:240px" placeholder="Search student or company..." @input="applyFilter"/>
        <span class="ms-auto text-muted" style="font-size:.85rem">{{ filtered.length }} records</span>
      </div>
    </div>
    <div class="card">
      <div class="card-header fw-semibold">All Applications</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr><th>#</th><th>Student</th><th>Company</th><th>Drive / Role</th><th>CGPA</th><th>Branch</th><th>Applied On</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr v-if="filtered.length===0"><td colspan="8" class="text-center text-muted py-5">No applications found</td></tr>
              <tr v-for="(a,i) in filtered" :key="a.id">
                <td class="text-muted" style="font-size:.8rem">{{ i+1 }}</td>
                <td>
                  <div class="fw-semibold" style="font-size:.9rem">{{ a.student_name }}</div>
                  <div class="text-muted" style="font-size:.75rem">{{ a.student_email }}</div>
                </td>
                <td style="font-size:.88rem">{{ a.company_name }}</td>
                <td style="font-size:.85rem">{{ a.drive_title }}</td>
                <td><span class="fw-semibold" :style="{color:a.student_cgpa>=8?'#198754':a.student_cgpa>=6?'#fd7e14':'#dc3545'}">{{ a.student_cgpa ?? '—' }}</span></td>
                <td style="font-size:.82rem">{{ a.student_branch || '—' }}</td>
                <td style="font-size:.82rem">{{ formatDate(a.applied_at) }}</td>
                <td>
                  <span class="badge rounded-pill px-3" :class="statusBadgeClass(a.status)">{{ a.status }}</span>
                  <div v-if="a.interview_date" class="text-muted mt-1" style="font-size:.72rem">Interview: {{ formatDate(a.interview_date) }}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { apps: [], filtered: [], loading: true, statusFilter: '', search: '' }; },
  async mounted() {
    try { const r = await api.listApplicationsAdmin(); this.apps = r.data; this.filtered = r.data; }
    finally { this.loading = false; }
  },
  methods: {
    formatDate, statusBadgeClass,
    applyFilter() {
      let d = this.apps;
      if (this.statusFilter) d = d.filter(a => a.status === this.statusFilter);
      if (this.search) {
        const q = this.search.toLowerCase();
        d = d.filter(a => a.student_name?.toLowerCase().includes(q) || a.company_name?.toLowerCase().includes(q) || a.drive_title?.toLowerCase().includes(q));
      }
      this.filtered = d;
    }
  }
};
