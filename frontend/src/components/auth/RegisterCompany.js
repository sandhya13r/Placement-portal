const RegisterCompany = {
  template: `
  <div class="auth-wrapper">
    <div class="auth-card" style="max-width:500px">
      <div class="text-center mb-4">
        <div class="auth-logo"><i class="bi bi-building me-2"></i>Company Registration</div>
        <p class="text-muted mt-1" style="font-size:.9rem">Register your company for campus recruitment</p>
      </div>
      <form @submit.prevent="doRegister">
        <div class="row g-3">
          <div class="col-12">
            <label class="form-label fw-semibold">Company Name *</label>
            <input v-model="form.company_name" class="form-control" placeholder="Acme Corp" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Work Email *</label>
            <input v-model="form.email" type="email" class="form-control" placeholder="hr@company.com" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Password *</label>
            <input v-model="form.password" type="password" class="form-control" placeholder="Min 8 characters" required minlength="8"/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">HR Contact Name</label>
            <input v-model="form.hr_contact" class="form-control" placeholder="HR Manager name"/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">HR Phone</label>
            <input v-model="form.hr_phone" class="form-control" placeholder="+91 9876543210"/>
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
            <textarea v-model="form.description" class="form-control" rows="3" placeholder="Brief about your company..."></textarea>
          </div>
        </div>
        <div v-if="error" class="alert alert-danger py-2 mt-3" style="font-size:.88rem">{{ error }}</div>
        <div v-if="success" class="alert alert-success py-2 mt-3">{{ success }}</div>
        <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold mt-3" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Submit for Approval
        </button>
        <p class="text-muted text-center mt-2" style="font-size:.8rem">Your registration will be reviewed by the placement cell before you can log in.</p>
      </form>
      <div class="text-center mt-2" style="font-size:.88rem">
        Already registered? <a href="#" @click.prevent="$router.push({name:'Login'})" class="text-primary fw-semibold">Sign in</a>
      </div>
    </div>
  </div>
  `,
  data() {
    return {
      form: { company_name:'', email:'', password:'', hr_contact:'', hr_phone:'', industry:'', website:'', description:'' },
      error: '', success: '', loading: false
    };
  },
  methods: {
    async doRegister() {
      this.error = ''; this.success = ''; this.loading = true;
      try {
        await api.registerCompany(this.form);
        this.success = 'Registration submitted! The admin will review your application. You will be able to log in after approval.';
        setTimeout(() => this.$router.push({ name: 'Login' }), 3000);
      } catch (e) {
        this.error = e.response?.data?.error || 'Registration failed.';
      } finally { this.loading = false; }
    }
  }
};
