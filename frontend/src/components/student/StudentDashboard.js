const StudentDashboard = {
  template: `
  <div>
    <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
    <div v-else>
      <!-- Stats -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-val text-primary">{{ data.available_drives }}</div>
            <div class="stat-label">Open Drives</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-val" style="color:#fd7e14">{{ data.my_applications }}</div>
            <div class="stat-label">My Applications</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-val" style="color:#198754">{{ data.selected_count }}</div>
            <div class="stat-label">Offers Received</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-card">
            <div class="stat-val" style="color:#6f42c1">{{ data.student?.cgpa || 0 }}</div>
            <div class="stat-label">CGPA</div>
          </div>
        </div>
      </div>

      <!-- Profile completeness -->
      <div class="card mb-4" v-if="!isProfileComplete">
        <div class="card-body d-flex align-items-center gap-3">
          <i class="bi bi-exclamation-triangle-fill text-warning" style="font-size:1.5rem"></i>
          <div class="flex-grow-1">
            <div class="fw-semibold">Complete your profile to apply for drives</div>
            <div class="text-muted" style="font-size:.85rem">Add your CGPA, branch, and upload a resume to be eligible.</div>
          </div>
          <button class="btn btn-outline-primary btn-sm" @click="$router.push({name:'StudentProfile'})">Complete Profile</button>
        </div>
      </div>

      <!-- Available Drives -->
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span class="fw-semibold">Available Placement Drives</span>
          <button class="btn btn-outline-primary btn-sm" @click="$router.push({name:'StudentDrives'})">View All</button>
        </div>
        <div class="card-body p-0">
          <div v-if="drives.length===0" class="text-center text-muted py-4">No open drives currently</div>
          <div v-for="d in drives.slice(0,5)" :key="d.id" class="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
            <div class="flex-grow-1">
              <div class="d-flex align-items-center gap-2">
                <div class="fw-semibold">{{ d.job_title }}</div>
                <span v-if="!d.eligible" class="badge bg-light text-muted" style="font-size:.72rem">Not eligible</span>
              </div>
              <div class="text-muted" style="font-size:.82rem">
                {{ d.company_name }} · {{ d.job_type }} · {{ d.package_lpa ? d.package_lpa+' LPA' : 'N/A' }}
              </div>
              <div class="text-muted" style="font-size:.78rem">Deadline: {{ formatDate(d.application_deadline) }}</div>
            </div>
            <div>
              <span v-if="d.already_applied" class="badge status-applied rounded-pill px-3 py-2">Applied</span>
              <button v-else-if="d.eligible" class="btn btn-primary btn-sm" @click="apply(d.id)">Apply Now</button>
              <button v-else class="btn btn-outline-secondary btn-sm" disabled>Not Eligible</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { loading: true, data: {}, drives: [] }; },
  async mounted() {
    try {
      const r = await api.studentDashboard();
      this.data = r.data;
      this.drives = r.data.drives || [];
    } finally { this.loading = false; }
  },
  computed: {
    isProfileComplete() {
      const p = this.data.student;
      return p && p.cgpa > 0 && p.branch && p.year;
    }
  },
  methods: {
    formatDate,
    async apply(driveId) {
      try {
        await api.applyDrive(driveId);
        toast('Application submitted!');
        const d = this.drives.find(x => x.id === driveId);
        if (d) d.already_applied = true;
        this.data.my_applications = (this.data.my_applications || 0) + 1;
      } catch (e) {
        toast(e.response?.data?.error || 'Failed to apply', 'danger');
      }
    }
  }
};
