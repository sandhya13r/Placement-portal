const StudentProfile = {
  template: `
  <div class="row g-3">
    <div class="col-md-8">
      <div class="card">
        <div class="card-header fw-semibold">Edit Profile</div>
        <div class="card-body">
          <form @submit.prevent="saveProfile" class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Full Name *</label>
              <input v-model="form.full_name" class="form-control" required/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Roll Number</label>
              <input v-model="form.roll_number" class="form-control"/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Branch</label>
              <select v-model="form.branch" class="form-select">
                <option value="">Select branch</option>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics & Communication</option>
                <option>Electrical Engineering</option>
                <option>Mechanical Engineering</option>
                <option>Civil Engineering</option>
                <option>Chemical Engineering</option>
                <option>MBA</option>
                <option>Other</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-semibold">Graduation Year</label>
              <input v-model.number="form.year" type="number" class="form-control" placeholder="2025"/>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-semibold">CGPA</label>
              <input v-model.number="form.cgpa" type="number" step="0.01" min="0" max="10" class="form-control"/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Phone</label>
              <input v-model="form.phone" class="form-control" placeholder="+91 9876543210"/>
            </div>
            <div class="col-12">
              <label class="form-label fw-semibold">Skills <span class="text-muted fw-normal">(comma-separated)</span></label>
              <input v-model="form.skills" class="form-control" placeholder="Python, Machine Learning, SQL, React"/>
            </div>
            <div class="col-12">
              <label class="form-label fw-semibold">Bio</label>
              <textarea v-model="form.bio" class="form-control" rows="3" placeholder="Brief intro about yourself..."></textarea>
            </div>
            <div class="col-12">
              <div v-if="profileSuccess" class="alert alert-success py-2">{{ profileSuccess }}</div>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>Save Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="col-md-4">
      <!-- Resume Upload -->
      <div class="card mb-3">
        <div class="card-header fw-semibold">Resume</div>
        <div class="card-body">
          <div v-if="form.resume_path" class="alert alert-success py-2 mb-3 d-flex align-items-center gap-2" style="font-size:.84rem">
            <i class="bi bi-file-earmark-check-fill text-success"></i>
            <span class="text-truncate">{{ form.resume_path }}</span>
          </div>
          <div v-else class="alert alert-warning py-2 mb-3" style="font-size:.84rem">
            <i class="bi bi-exclamation-triangle me-1"></i>No resume uploaded yet
          </div>
          <input type="file" class="form-control mb-2" ref="resumeInput" accept=".pdf,.doc,.docx"/>
          <button class="btn btn-outline-primary w-100" @click="uploadResume" :disabled="uploading">
            <span v-if="uploading" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-cloud-upload me-1"></i>Upload Resume
          </button>
          <div class="text-muted mt-1" style="font-size:.75rem">PDF, DOC, DOCX — max 5MB</div>
        </div>
      </div>

      <!-- Skills display -->
      <div class="card mb-3" v-if="form.skills">
        <div class="card-header fw-semibold">Skills</div>
        <div class="card-body d-flex flex-wrap gap-2">
          <span v-for="s in skillList" :key="s" class="badge bg-light text-dark border" style="font-size:.8rem">{{ s }}</span>
        </div>
      </div>

      <!-- Change Password -->
      <div class="card">
        <div class="card-header fw-semibold">Change Password</div>
        <div class="card-body">
          <form @submit.prevent="changePassword" class="row g-2">
            <div class="col-12">
              <input v-model="pwd.old_password" type="password" class="form-control" placeholder="Current password" required/>
            </div>
            <div class="col-12">
              <input v-model="pwd.new_password" type="password" class="form-control" placeholder="New password (min 8)" required minlength="8"/>
            </div>
            <div v-if="pwdMsg" class="col-12">
              <div class="alert py-2" :class="pwdMsg.ok?'alert-success':'alert-danger'" style="font-size:.82rem">{{ pwdMsg.text }}</div>
            </div>
            <div class="col-12">
              <button type="submit" class="btn btn-outline-secondary w-100">Update Password</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
  `,
  data() {
    return { form: {}, saving: false, profileSuccess: '', uploading: false, pwd: { old_password: '', new_password: '' }, pwdMsg: null };
  },
  async mounted() {
    const r = await api.studentProfile();
    this.form = r.data;
  },
  computed: {
    skillList() { return (this.form.skills || '').split(',').map(s => s.trim()).filter(Boolean); }
  },
  methods: {
    async saveProfile() {
      this.saving = true; this.profileSuccess = '';
      try {
        const r = await api.updateStudentProfile(this.form);
        store.updateProfile(r.data);
        this.profileSuccess = 'Profile saved successfully!';
        toast('Profile updated!');
      } finally { this.saving = false; }
    },
    async uploadResume() {
      const file = this.$refs.resumeInput.files[0];
      if (!file) { toast('Please select a file first', 'warning'); return; }
      this.uploading = true;
      try {
        const fd = new FormData(); fd.append('resume', file);
        const r = await api.uploadResume(fd);
        this.form.resume_path = r.data.resume_path;
        toast('Resume uploaded successfully!');
      } catch(e) { toast(e.response?.data?.error || 'Upload failed', 'danger'); }
      finally { this.uploading = false; }
    },
    async changePassword() {
      try {
        await api.changePassword(this.pwd);
        this.pwdMsg = { ok: true, text: 'Password updated successfully!' };
        this.pwd = { old_password: '', new_password: '' };
      } catch(e) { this.pwdMsg = { ok: false, text: e.response?.data?.error || 'Failed to update password' }; }
    }
  }
};
