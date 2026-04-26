const AdminStudents = {
  template: `
  <div>
    <div class="card mb-3">
      <div class="card-body d-flex gap-2 flex-wrap">
        <input v-model="search" class="form-control" style="max-width:260px" placeholder="Search name or roll no..." @input="load"/>
        <select v-model="branchFilter" class="form-select" style="max-width:220px" @change="load">
          <option value="">All Branches</option>
          <option>Computer Science</option>
          <option>Information Technology</option>
          <option>Electronics & Communication</option>
          <option>Electrical Engineering</option>
          <option>Mechanical Engineering</option>
          <option>Civil Engineering</option>
        </select>
      </div>
    </div>

    <div class="card">
      <div class="card-header fw-semibold">Students ({{ students.length }})</div>
      <div class="card-body p-0">
        <div v-if="loading" class="loading-spinner"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr><th>Name</th><th>Roll No</th><th>Branch</th><th>CGPA</th><th>Year</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr v-if="students.length===0"><td colspan="7" class="text-center text-muted py-4">No students found</td></tr>
              <tr v-for="s in students" :key="s.id">
                <td>
                  <div class="fw-semibold">{{ s.full_name }}</div>
                  <div class="text-muted" style="font-size:.78rem">{{ s.email }}</div>
                </td>
                <td style="font-size:.88rem">{{ s.roll_number || '—' }}</td>
                <td style="font-size:.88rem">{{ s.branch || '—' }}</td>
                <td><span class="fw-semibold" :style="{color: s.cgpa>=8?'#198754':s.cgpa>=6?'#fd7e14':'#dc3545'}">{{ s.cgpa }}</span></td>
                <td style="font-size:.88rem">{{ s.year || '—' }}</td>
                <td>
                  <span v-if="s.is_blacklisted" class="badge bg-dark">Blacklisted</span>
                  <span v-else-if="!s.is_active" class="badge bg-secondary">Inactive</span>
                  <span v-else class="badge bg-success">Active</span>
                </td>
                <td>
                  <div class="d-flex gap-1">
                    <button class="btn btn-xs" :class="s.is_blacklisted?'btn-warning':'btn-outline-dark'" @click="toggleBlacklist(s)">
                      {{ s.is_blacklisted ? 'Unblacklist' : 'Blacklist' }}
                    </button>
                    <button class="btn btn-xs btn-outline-secondary" @click="viewDetail(s.id)">View</button>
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
            <h5 class="modal-title">{{ selected.student.full_name }}</h5>
            <button class="btn-close" @click="selected=null"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3 mb-3">
              <div class="col-md-4"><strong>Email:</strong><br/>{{ selected.student.email }}</div>
              <div class="col-md-4"><strong>Roll No:</strong><br/>{{ selected.student.roll_number || '—' }}</div>
              <div class="col-md-4"><strong>Phone:</strong><br/>{{ selected.student.phone || '—' }}</div>
              <div class="col-md-4"><strong>Branch:</strong><br/>{{ selected.student.branch || '—' }}</div>
              <div class="col-md-4"><strong>Year:</strong><br/>{{ selected.student.year || '—' }}</div>
              <div class="col-md-4"><strong>CGPA:</strong><br/>{{ selected.student.cgpa }}</div>
              <div class="col-12"><strong>Skills:</strong><br/>{{ selected.student.skills || '—' }}</div>
            </div>
            <h6>Application History</h6>
            <table class="table table-sm">
              <thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Applied</th></tr></thead>
              <tbody>
                <tr v-if="selected.applications.length===0"><td colspan="4" class="text-muted">No applications</td></tr>
                <tr v-for="a in selected.applications" :key="a.id">
                  <td>{{ a.company_name }}</td>
                  <td>{{ a.drive_title }}</td>
                  <td><span class="badge rounded-pill" :class="statusBadgeClass(a.status)">{{ a.status }}</span></td>
                  <td>{{ formatDate(a.applied_at) }}</td>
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
    return { students: [], loading: true, search: '', branchFilter: '', selected: null };
  },
  async mounted() { await this.load(); },
  methods: {
    formatDate, statusBadgeClass,
    async load() {
      this.loading = true;
      try {
        const res = await api.listStudentsAdmin({ search: this.search, branch: this.branchFilter });
        this.students = res.data;
      } finally { this.loading = false; }
    },
    async toggleBlacklist(s) {
      await api.blacklistStudent(s.id, !s.is_blacklisted);
      toast(s.is_blacklisted ? 'Student un-blacklisted' : 'Student blacklisted', s.is_blacklisted ? 'success' : 'warning');
      await this.load();
    },
    async viewDetail(id) {
      const res = await api.getStudentDetail(id);
      this.selected = res.data;
    }
  }
};
