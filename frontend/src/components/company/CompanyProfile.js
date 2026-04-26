const CompanyProfile = {
  template: `
  <div class="row justify-content-center">
    <div class="col-md-8">
      <div class="card">
        <div class="card-header fw-semibold">Company Profile</div>
        <div class="card-body">
          <form @submit.prevent="save" class="row g-3">
            <div class="col-12">
              <label class="form-label fw-semibold">Company Name *</label>
              <input v-model="form.company_name" class="form-control" required/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">HR Contact Name</label>
              <input v-model="form.hr_contact" class="form-control"/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">HR Phone</label>
              <input v-model="form.hr_phone" class="form-control"/>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Industry</label>
              <select v-model="form.industry" class="form-select">
                <option value="">Select industry</option>
                <option>Information Technology</option>
                <option>Finance & Banking</option>
                <option>Consulting</option>
                <option>E-commerce</option>
                <option>Manufacturing</option>
                <option>Healthcare</option>
                <option>Education</option>
                <option>Other</option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Website</label>
              <input v-model="form.website" class="form-control" placeholder="https://company.com"/>
            </div>
            <div class="col-12">
              <label class="form-label fw-semibold">Company Description</label>
              <textarea v-model="form.description" class="form-control" rows="4" placeholder="Tell students about your company..."></textarea>
            </div>
            <div class="col-12">
              <div v-if="success" class="alert alert-success py-2 mb-2">{{ success }}</div>
              <div v-if="error" class="alert alert-danger py-2 mb-2">{{ error }}</div>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-header fw-semibold">Account Info</div>
        <div class="card-body">
          <div class="mb-3">
            <label class="form-label fw-semibold">Registered Email</label>
            <input :value="store.user?.email" class="form-control" disabled/>
          </div>
          <form @submit.prevent="changePassword" class="row g-2">
            <div class="col-md-4">
              <input v-model="pwd.old_password" type="password" class="form-control" placeholder="Current password" required/>
            </div>
            <div class="col-md-4">
              <input v-model="pwd.new_password" type="password" class="form-control" placeholder="New password" required minlength="8"/>
            </div>
            <div class="col-md-4">
              <button type="submit" class="btn btn-outline-secondary w-100">Update Password</button>
            </div>
            <div v-if="pwdMsg" class="col-12">
              <div class="alert py-2" :class="pwdMsg.ok ? 'alert-success' : 'alert-danger'" style="font-size:.85rem">{{ pwdMsg.text }}</div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
  `,
  data() { return { form: {}, saving: false, success: '', error: '', store, pwd: { old_password: '', new_password: '' }, pwdMsg: null }; },
  async mounted() {
    const r = await api.companyProfile();
    this.form = r.data;
  },
  methods: {
    async save() {
      this.saving = true; this.success = ''; this.error = '';
      try {
        const r = await api.updateCompanyProfile(this.form);
        store.updateProfile(r.data);
        this.success = 'Profile updated successfully!';
        toast('Profile saved!');
      } catch(e) { this.error = e.response?.data?.error || 'Failed to save'; }
      finally { this.saving = false; }
    },
    async changePassword() {
      try {
        await api.changePassword(this.pwd);
        this.pwdMsg = { ok: true, text: 'Password updated!' };
        this.pwd = { old_password: '', new_password: '' };
      } catch(e) {
        this.pwdMsg = { ok: false, text: e.response?.data?.error || 'Failed' };
      }
    }
  }
};
