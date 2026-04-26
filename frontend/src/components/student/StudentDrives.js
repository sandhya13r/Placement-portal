const StudentDrives = {
  template: `
  <div>
    <div class="card mb-3">
      <div class="card-body d-flex gap-2 flex-wrap align-items-center">
        <input v-model="search" class="form-control" style="max-width:240px" placeholder="Search drives..." @input="load"/>
        <div class="form-check ms-2">
          <input v-model="eligibleOnly" class="form-check-input" type="checkbox" id="eligChk" @change="load"/>
          <label class="form-check-label" for="eligChk">Show eligible only</label>
        </div>
      </div>
    </div>

    <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
    <div v-else>
      <div v-if="filtered.length===0" class="text-center text-muted py-5">No drives available</div>
      <div class="row g-3">
        <div class="col-md-6" v-for="d in filtered" :key="d.id">
          <div class="card h-100" :style="{'border-left': d.already_applied ? '4px solid #198754' : d.eligible ? '4px solid #1a56db' : '4px solid #dee2e6'}">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 class="mb-0 fw-bold">{{ d.job_title }}</h6>
                  <div class="text-muted" style="font-size:.83rem">{{ d.company_name }}</div>
                </div>
                <div class="text-end">
                  <div class="fw-bold text-success" style="font-size:.95rem">{{ d.package_lpa ? d.package_lpa+' LPA' : 'N/A' }}</div>
                  <div style="font-size:.75rem" class="text-muted">{{ d.job_type }}</div>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 mb-3">
                <span class="badge bg-light text-dark" style="font-size:.75rem"><i class="bi bi-geo-alt me-1"></i>{{ d.job_location || 'N/A' }}</span>
                <span class="badge bg-light text-dark" style="font-size:.75rem"><i class="bi bi-mortarboard me-1"></i>CGPA ≥ {{ d.required_cgpa }}</span>
                <span class="badge bg-light text-dark" style="font-size:.75rem"><i class="bi bi-diagram-2 me-1"></i>{{ d.required_branch || 'All' }}</span>
              </div>

              <p class="text-muted mb-3" style="font-size:.82rem;line-height:1.5">{{ truncate(d.job_description) }}</p>

              <div class="d-flex justify-content-between align-items-center mt-auto">
                <div style="font-size:.78rem;color:#dc3545"><i class="bi bi-clock me-1"></i>Deadline: {{ formatDate(d.application_deadline) }}</div>
                <div>
                  <span v-if="d.already_applied" class="badge status-applied rounded-pill px-3 py-2">Applied ✓</span>
                  <button v-else-if="d.eligible" class="btn btn-primary btn-sm px-4" @click="apply(d)">Apply Now</button>
                  <button v-else class="btn btn-outline-secondary btn-sm" disabled title="You do not meet eligibility criteria">Not Eligible</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { drives: [], loading: true, search: '', eligibleOnly: false }; },
  async mounted() { await this.load(); },
  computed: {
    filtered() {
      let d = this.drives;
      if (this.eligibleOnly) d = d.filter(x => x.eligible);
      return d;
    }
  },
  methods: {
    formatDate,
    truncate(s) { if (!s) return ''; return s.length > 120 ? s.slice(0, 120) + '…' : s; },
    async load() {
      this.loading = true;
      try { const r = await api.listDrivesStudent({ search: this.search }); this.drives = r.data; }
      finally { this.loading = false; }
    },
    async apply(d) {
      try {
        await api.applyDrive(d.id);
        d.already_applied = true;
        toast('Application submitted!');
      } catch (e) { toast(e.response?.data?.error || 'Could not apply', 'danger'); }
    }
  }
};
