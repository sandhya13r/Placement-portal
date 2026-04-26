const AdminCompanies = {
  template: `
  <div>
    <!-- Filters -->
    <div class="card mb-3">
      <div class="card-body d-flex gap-2 flex-wrap">
        <input v-model="search" class="form-control" style="max-width:260px" placeholder="Search company name..." @input="load"/>
        <select v-model="statusFilter" class="form-select" style="max-width:160px" @change="load">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>

    <div class="card">
      <div class="card-header fw-semibold">Companies ({{ companies.length }})</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th>Company</th><th>Email</th><th>Industry</th>
                <th>Status</th><th>Registered</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="companies.length===0"><td colspan="6" class="text-center text-muted py-4">No companies found</td></tr>
              <tr v-for="c in companies" :key="c.id">
                <td>
                  <div class="fw-semibold">{{ c.company_name }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ c.hr_contact }}</div>
                </td>
                <td style="font-size:.88rem">{{ c.email }}</td>
                <td style="font-size:.88rem">{{ c.industry || '—' }}</td>
                <td>
                  <span class="badge rounded-pill" :class="statusBadgeClass(c.approval_status)">{{ c.approval_status }}</span>
                  <span v-if="c.is_blacklisted" class="badge bg-dark ms-1">blacklisted</span>
                </td>
                <td style="font-size:.82rem">{{ formatDate(c.created_at) }}</td>
                <td>
                  <div class="d-flex gap-1 flex-wrap">
                    <button v-if="c.approval_status==='pending'" class="btn btn-xs btn-success" @click="approve(c.id,'approved')">Approve</button>
                    <button v-if="c.approval_status==='pending'" class="btn btn-xs btn-outline-danger" @click="approve(c.id,'rejected')">Reject</button>
                    <button v-if="c.approval_status==='approved'" class="btn btn-xs btn-outline-danger" @click="approve(c.id,'rejected')">Revoke</button>
                    <button v-if="c.approval_status==='rejected'" class="btn btn-xs btn-outline-success" @click="approve(c.id,'approved')">Re-approve</button>
                    <button class="btn btn-xs" :class="c.is_blacklisted?'btn-warning':'btn-outline-dark'" @click="toggleBlacklist(c)">
                      {{ c.is_blacklisted ? 'Unblacklist' : 'Blacklist' }}
                    </button>
                    <button class="btn btn-xs btn-outline-secondary" @click="viewDetail(c.id)">View</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div v-if="selected" class="modal fade show d-block" style="background:rgba(0,0,0,.45)">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ selected.company.company_name }}</h5>
            <button class="btn-close" @click="selected=null"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3 mb-3">
              <div class="col-md-6"><strong>Email:</strong> {{ selected.company.email }}</div>
              <div class="col-md-6"><strong>Industry:</strong> {{ selected.company.industry || '—' }}</div>
              <div class="col-md-6"><strong>HR Contact:</strong> {{ selected.company.hr_contact || '—' }}</div>
              <div class="col-md-6"><strong>Website:</strong> {{ selected.company.website || '—' }}</div>
              <div class="col-12"><strong>Description:</strong> {{ selected.company.description || '—' }}</div>
            </div>
            <h6>Placement Drives</h6>
            <table class="table table-sm">
              <thead><tr><th>Title</th><th>Status</th><th>Deadline</th><th>Applicants</th></tr></thead>
              <tbody>
                <tr v-if="selected.drives.length===0"><td colspan="4" class="text-muted">No drives yet</td></tr>
                <tr v-for="d in selected.drives" :key="d.id">
                  <td>{{ d.job_title }}</td>
                  <td><span class="badge rounded-pill" :class="statusBadgeClass(d.status)">{{ d.status }}</span></td>
                  <td>{{ formatDate(d.application_deadline) }}</td>
                  <td>{{ d.applicant_count }}</td>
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
    return { companies: [], loading: true, search: '', statusFilter: '', selected: null };
  },
  async mounted() { await this.load(); },
  methods: {
    formatDate, statusBadgeClass,
    async load() {
      this.loading = true;
      try {
        const res = await api.listCompanies({ search: this.search, status: this.statusFilter });
        this.companies = res.data;
      } finally { this.loading = false; }
    },
    async approve(id, action) {
      await api.approveCompany(id, action);
      toast(`Company ${action}`);
      await this.load();
    },
    async toggleBlacklist(c) {
      await api.blacklistCompany(c.id, !c.is_blacklisted);
      toast(c.is_blacklisted ? 'Company un-blacklisted' : 'Company blacklisted', c.is_blacklisted ? 'success' : 'warning');
      await this.load();
    },
    async viewDetail(id) {
      const res = await api.getCompanyDetail(id);
      this.selected = res.data;
    }
  }
};
