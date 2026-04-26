const RegisterStudent = {
  template: `
  <div class="auth-wrapper">
    <div class="auth-card" style="max-width:500px">
      <div class="text-center mb-4">
        <div class="auth-logo"><i class="bi bi-mortarboard-fill me-2"></i>Student Registration</div>
        <p class="text-muted mt-1" style="font-size:.9rem">Create your student account</p>
      </div>
      <form @submit.prevent="doRegister">
        <div class="row g-3">
          <div class="col-12">
            <label class="form-label fw-semibold">Full Name *</label>
            <input v-model="form.full_name" class="form-control" placeholder="Your full name" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Email *</label>
            <input v-model="form.email" type="email" class="form-control" placeholder="student@college.edu" required/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Password *</label>
            <input v-model="form.password" type="password" class="form-control" placeholder="Min 8 characters" required minlength="8"/>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">Roll Number</label>
            <input v-model="form.roll_number" class="form-control" placeholder="e.g. 21CS001"/>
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
          <div class="col-md-6">
            <label class="form-label fw-semibold">Graduation Year</label>
            <select v-model="form.year" class="form-select">
              <option value="">Select year</option>
              <option v-for="y in years" :value="y">{{ y }}</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-semibold">CGPA</label>
            <input v-model.number="form.cgpa" type="number" step="0.01" min="0" max="10" class="form-control" placeholder="e.g. 8.5"/>
          </div>
          <div class="col-12">
            <label class="form-label fw-semibold">Phone</label>
            <input v-model="form.phone" class="form-control" placeholder="+91 9876543210"/>
          </div>
        </div>
        <div v-if="error" class="alert alert-danger py-2 mt-3" style="font-size:.88rem">{{ error }}</div>
        <div v-if="success" class="alert alert-success py-2 mt-3" style="font-size:.88rem">{{ success }}</div>
        <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold mt-3" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          Create Account
        </button>
      </form>
      <div class="text-center mt-3" style="font-size:.88rem">
        Already have an account? <a href="#" @click.prevent="$router.push({name:'Login'})" class="text-primary fw-semibold">Sign in</a>
      </div>
    </div>
  </div>
  `,
  data() {
    const currentYear = new Date().getFullYear();
    return {
      form: { full_name:'', email:'', password:'', roll_number:'', branch:'', year:'', cgpa:'', phone:'' },
      years: [currentYear, currentYear+1, currentYear+2, currentYear+3],
      error: '', success: '', loading: false
    };
  },
  methods: {
    async doRegister() {
      this.error = ''; this.success = ''; this.loading = true;
      try {
        const res = await api.registerStudent(this.form);
        store.login(res.data.token, res.data.user, res.data.profile);
        this.$router.push({ name: 'StudentDashboard' });
      } catch (e) {
        this.error = e.response?.data?.error || 'Registration failed.';
      } finally { this.loading = false; }
    }
  }
};
