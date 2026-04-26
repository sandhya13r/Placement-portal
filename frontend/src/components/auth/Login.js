const Login = {
  template: `
  <div class="auth-wrapper">
    <div class="auth-card">
      <div class="text-center mb-4">
        <div class="auth-logo"><i class="bi bi-mortarboard-fill me-2"></i>PlacementPortal</div>
        <p class="text-muted mt-1" style="font-size:.9rem">Institute Placement Management System</p>
      </div>
      <form @submit.prevent="doLogin">
        <div class="mb-3">
          <label class="form-label fw-semibold">Email address</label>
          <input v-model="form.email" type="email" class="form-control" placeholder="you@example.com" required/>
        </div>
        <div class="mb-3">
          <label class="form-label fw-semibold">Password</label>
          <div class="input-group">
            <input v-model="form.password" :type="showPwd?'text':'password'" class="form-control" placeholder="Password" required/>
            <button class="btn btn-outline-secondary" type="button" @click="showPwd=!showPwd">
              <i :class="showPwd?'bi-eye-slash':'bi-eye'" class="bi"></i>
            </button>
          </div>
        </div>
        <div v-if="error" class="alert alert-danger py-2 mb-3" style="font-size:.88rem">{{ error }}</div>
        <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Sign In
        </button>
      </form>
      <hr class="my-3"/>
      <div class="text-center" style="font-size:.88rem">
        <span class="text-muted">New student? </span>
        <a href="#" @click.prevent="$router.push({name:'RegisterStudent'})" class="text-primary fw-semibold">Register here</a>
      </div>
      <div class="text-center mt-1" style="font-size:.88rem">
        <span class="text-muted">Register your company? </span>
        <a href="#" @click.prevent="$router.push({name:'RegisterCompany'})" class="text-primary fw-semibold">Apply here</a>
      </div>
      <div class="mt-3 p-3 rounded" style="background:#f8f9fa;font-size:.78rem;color:#6c757d">
        <strong>Demo Admin:</strong> admin@placement.com / Admin@1234
      </div>
    </div>
  </div>
  `,
  data() {
    return { form: { email: '', password: '' }, error: '', loading: false, showPwd: false };
  },
  methods: {
    async doLogin() {
      this.error = ''; this.loading = true;
      try {
        const res = await api.login(this.form);
        store.login(res.data.token, res.data.user, res.data.profile);
        const role = res.data.user.role;
        if (role === 'admin') this.$router.push({ name: 'AdminDashboard' });
        else if (role === 'company') this.$router.push({ name: 'CompanyDashboard' });
        else this.$router.push({ name: 'StudentDashboard' });
      } catch (e) {
        this.error = e.response?.data?.error || 'Login failed. Please try again.';
      } finally { this.loading = false; }
    }
  }
};
