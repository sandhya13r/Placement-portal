const CompanyDrives = {
  template: `
  <div>
    <div class="d-flex justify-content-end mb-3">
      <button class="btn btn-primary" @click="openModal()"><i class="bi bi-plus-lg me-1"></i>Create Drive</button>
    </div>
    <div class="card">
      <div class="card-header fw-semibold">Placement Drives</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>Title</th><th>Package</th><th>Eligibility</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <tr v-if="drives.length===0"><td colspan="6" class="text-center text-muted py-4">No drives yet</td></tr>
              <tr v-for="d in drives" :key="d.id">
                <td>
                  <div class="fw-semibold">{{ d.job_title }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ d.job_type }} · {{ d.job_location || 'Remote' }}</div>
                </td>
                <td style="font-size:.88rem">{{ d.package_lpa ? d.package_lpa+' LPA' : '—' }}</td>
                <td style="font-size:.78rem">CGPA ≥ {{ d.required_cgpa }}<br/>{{ d.required_branch || 'All' }}</td>
                <td style="font-size:.82rem">{{ formatDate(d.application_deadline) }}</td>
                <td><span class="badge rounded-pill" :class="statusBadgeClass(d.status)">{{ d.status }}</span></td>
                <td>
                  <div class="d-flex gap-1 flex-wrap">
                    <button v-if="d.status!=='approved'" class="btn btn-xs btn-outline-primary" @click="openModal(d)">Edit</button>
                    <button v-if="d.status==='approved'" class="btn btn-xs btn-outline-danger" @click="closeDrive(d.id)">Close</button>
                    <button class="btn btn-xs btn-outline-secondary" @click="$router.push({name:'CompanyApplications',query:{drive:d.id}})">Applications</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showModal" class="modal fade show d-block" style="background:rgba(0,0,0,.45)">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Edit Drive' : 'Create Placement Drive' }}</h5>
            <button class="btn-close" @click="showModal=false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveDrive" class="row g-3">
              <div class="col-md-8">
                <label class="form-label fw-semibold">Job Title *</label>
                <input v-model="form.job_title" class="form-control" required/>
              </div>
              <div class="col-md-4">
                <label class="form-label fw-semibold">Job Type</label>
                <select v-model="form.job_type" class="form-select">
                  <option>Full-time</option><option>Internship</option><option>Contract</option>
                </select>
              </div>
              <div class="col-12">
                <label class="form-label fw-semibold">Job Description</label>
                <textarea v-model="form.job_description" class="form-control" rows="4"></textarea>
              </div>
              <div class="col-md-4">
                <label class="form-label fw-semibold">Package (LPA)</label>
                <input v-model.number="form.package_lpa" type="number" step="0.5" class="form-control"/>
              </div>
              <div class="col-md-8">
                <label class="form-label fw-semibold">Job Location</label>
                <input v-model="form.job_location" class="form-control" placeholder="e.g. Bangalore, Remote"/>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Min CGPA Required</label>
                <input v-model.number="form.required_cgpa" type="number" step="0.1" min="0" max="10" class="form-control"/>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Eligible Branches (comma-separated or All)</label>
                <input v-model="form.required_branch" class="form-control" placeholder="All or Computer Science, IT"/>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Graduation Year (blank = all)</label>
                <input v-model.number="form.required_year" type="number" class="form-control" placeholder="e.g. 2025"/>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Application Deadline *</label>
                <input v-model="form.application_deadline" type="datetime-local" class="form-control" required/>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Drive Date</label>
                <input v-model="form.drive_date" type="datetime-local" class="form-control"/>
              </div>
              <div class="col-12">
                <div v-if="formError" class="alert alert-danger py-2">{{ formError }}</div>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                  {{ editing ? 'Update Drive' : 'Submit for Approval' }}
                </button>
                <button type="button" class="btn btn-outline-secondary ms-2" @click="showModal=false">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  data() {
    return {
      drives: [], loading: true, showModal: false, editing: null, saving: false, formError: '',
      form: { job_title:'', job_description:'', package_lpa:'', job_location:'', job_type:'Full-time', required_branch:'All', required_cgpa:0, required_year:'', application_deadline:'', drive_date:'' }
    };
  },
  async mounted() { await this.load(); },
  methods: {
    formatDate, statusBadgeClass,
    async load() {
      this.loading = true;
      try { const r = await api.listCompanyDrives(); this.drives = r.data; }
      finally { this.loading = false; }
    },
    openModal(drive = null) {
      this.formError = '';
      this.editing = drive;
      if (drive) {
        this.form = { ...drive, application_deadline: drive.application_deadline?.slice(0,16)||'', drive_date: drive.drive_date?.slice(0,16)||'' };
      } else {
        this.form = { job_title:'', job_description:'', package_lpa:'', job_location:'', job_type:'Full-time', required_branch:'All', required_cgpa:0, required_year:'', application_deadline:'', drive_date:'' };
      }
      this.showModal = true;
    },
    async saveDrive() {
      this.saving = true; this.formError = '';
      try {
        if (this.editing) { await api.updateDrive(this.editing.id, this.form); toast('Drive updated'); }
        else { await api.createDrive(this.form); toast('Drive submitted for approval'); }
        this.showModal = false;
        await this.load();
      } catch (e) { this.formError = e.response?.data?.error || 'Failed to save drive'; }
      finally { this.saving = false; }
    },
    async closeDrive(id) {
      if (!confirm('Close this drive? No new applications will be accepted.')) return;
      await api.closeDrive(id); toast('Drive closed'); await this.load();
    }
  }
};
