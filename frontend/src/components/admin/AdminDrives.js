const AdminDrives = {
  template: `
  <div>
    <div class="card mb-3">
      <div class="card-body d-flex gap-2">
        <select v-model="statusFilter" class="form-select" style="max-width:160px" @change="load">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="closed">Closed</option>
        </select>
      </div>
    </div>
    <div class="card">
      <div class="card-header fw-semibold">Placement Drives ({{ drives.length }})</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr><th>Job Title</th><th>Company</th><th>Package</th><th>Eligibility</th><th>Deadline</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr v-if="drives.length===0"><td colspan="7" class="text-center text-muted py-4">No drives found</td></tr>
              <tr v-for="d in drives" :key="d.id">
                <td>
                  <div class="fw-semibold">{{ d.job_title }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ d.job_type }} · {{ d.job_location || 'N/A' }}</div>
                </td>
                <td style="font-size:.88rem">{{ d.company_name }}</td>
                <td style="font-size:.88rem">{{ d.package_lpa ? d.package_lpa + ' LPA' : '—' }}</td>
                <td style="font-size:.78rem">
                  CGPA ≥ {{ d.required_cgpa || 0 }}<br/>
                  {{ d.required_branch || 'All' }}
                </td>
                <td style="font-size:.82rem">{{ formatDate(d.application_deadline) }}</td>
                <td><span class="badge rounded-pill" :class="statusBadgeClass(d.status)">{{ d.status }}</span></td>
                <td>
                  <div class="d-flex gap-1">
                    <button v-if="d.status==='pending'" class="btn btn-xs btn-success" @click="approve(d.id,'approved')">Approve</button>
                    <button v-if="d.status==='pending'" class="btn btn-xs btn-outline-danger" @click="approve(d.id,'rejected')">Reject</button>
                    <button v-if="d.status==='approved'" class="btn btn-xs btn-outline-danger" @click="approve(d.id,'rejected')">Revoke</button>
                    <span class="text-muted" style="font-size:.8rem">{{ d.applicant_count }} applicants</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { drives: [], loading: true, statusFilter: '' }; },
  async mounted() { await this.load(); },
  methods: {
    formatDate, statusBadgeClass,
    async load() {
      this.loading = true;
      try { const r = await api.listDrivesAdmin({ status: this.statusFilter }); this.drives = r.data; }
      finally { this.loading = false; }
    },
    async approve(id, action) {
      await api.approveDrive(id, action);
      toast(`Drive ${action}`);
      await this.load();
    }
  }
};

// AdminApplications is defined in its own file: AdminApplications.js
