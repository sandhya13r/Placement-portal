from extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # admin | company | student
    is_active = db.Column(db.Boolean, default=True)
    is_blacklisted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    company_profile = db.relationship('CompanyProfile', backref='user', uselist=False, cascade='all, delete-orphan')
    student_profile = db.relationship('StudentProfile', backref='user', uselist=False, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'is_active': self.is_active,
            'is_blacklisted': self.is_blacklisted,
            'created_at': self.created_at.isoformat()
        }


class CompanyProfile(db.Model):
    __tablename__ = 'company_profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    company_name = db.Column(db.String(200), nullable=False)
    hr_contact = db.Column(db.String(150))
    hr_phone = db.Column(db.String(20))
    website = db.Column(db.String(255))
    description = db.Column(db.Text)
    industry = db.Column(db.String(100))
    approval_status = db.Column(db.String(20), default='pending')  # pending | approved | rejected
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    drives = db.relationship('PlacementDrive', backref='company', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'company_name': self.company_name,
            'hr_contact': self.hr_contact,
            'hr_phone': self.hr_phone,
            'website': self.website,
            'description': self.description,
            'industry': self.industry,
            'approval_status': self.approval_status,
            'email': self.user.email if self.user else '',
            'is_active': self.user.is_active if self.user else True,
            'is_blacklisted': self.user.is_blacklisted if self.user else False,
            'created_at': self.created_at.isoformat()
        }


class StudentProfile(db.Model):
    __tablename__ = 'student_profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    full_name = db.Column(db.String(200), nullable=False)
    roll_number = db.Column(db.String(50), unique=True)
    branch = db.Column(db.String(100))
    year = db.Column(db.Integer)
    cgpa = db.Column(db.Float, default=0.0)
    phone = db.Column(db.String(20))
    resume_path = db.Column(db.String(500))
    skills = db.Column(db.Text)
    bio = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    applications = db.relationship('Application', backref='student', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'full_name': self.full_name,
            'roll_number': self.roll_number,
            'branch': self.branch,
            'year': self.year,
            'cgpa': self.cgpa,
            'phone': self.phone,
            'resume_path': self.resume_path,
            'skills': self.skills,
            'bio': self.bio,
            'email': self.user.email if self.user else '',
            'is_active': self.user.is_active if self.user else True,
            'is_blacklisted': self.user.is_blacklisted if self.user else False,
            'created_at': self.created_at.isoformat()
        }


class PlacementDrive(db.Model):
    __tablename__ = 'placement_drives'
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('company_profiles.id'), nullable=False)
    job_title = db.Column(db.String(200), nullable=False)
    job_description = db.Column(db.Text)
    package_lpa = db.Column(db.Float)
    job_location = db.Column(db.String(200))
    job_type = db.Column(db.String(50), default='Full-time')  # Full-time | Internship | Contract
    required_branch = db.Column(db.String(500))   # comma-separated or 'All'
    required_cgpa = db.Column(db.Float, default=0.0)
    required_year = db.Column(db.Integer)         # graduation year or None for all
    application_deadline = db.Column(db.DateTime)
    drive_date = db.Column(db.DateTime)
    status = db.Column(db.String(20), default='pending')  # pending | approved | rejected | closed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    applications = db.relationship('Application', backref='drive', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'company_id': self.company_id,
            'company_name': self.company.company_name if self.company else '',
            'job_title': self.job_title,
            'job_description': self.job_description,
            'package_lpa': self.package_lpa,
            'job_location': self.job_location,
            'job_type': self.job_type,
            'required_branch': self.required_branch,
            'required_cgpa': self.required_cgpa,
            'required_year': self.required_year,
            'application_deadline': self.application_deadline.isoformat() if self.application_deadline else None,
            'drive_date': self.drive_date.isoformat() if self.drive_date else None,
            'status': self.status,
            'applicant_count': len(self.applications),
            'created_at': self.created_at.isoformat()
        }


class Application(db.Model):
    __tablename__ = 'applications'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student_profiles.id'), nullable=False)
    drive_id = db.Column(db.Integer, db.ForeignKey('placement_drives.id'), nullable=False)
    status = db.Column(db.String(20), default='applied')  # applied | shortlisted | selected | rejected
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    notes = db.Column(db.Text)
    interview_date = db.Column(db.DateTime)

    __table_args__ = (db.UniqueConstraint('student_id', 'drive_id', name='uq_student_drive'),)

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student.full_name if self.student else '',
            'student_email': self.student.user.email if self.student and self.student.user else '',
            'student_cgpa': self.student.cgpa if self.student else None,
            'student_branch': self.student.branch if self.student else '',
            'drive_id': self.drive_id,
            'drive_title': self.drive.job_title if self.drive else '',
            'company_name': self.drive.company.company_name if self.drive and self.drive.company else '',
            'status': self.status,
            'applied_at': self.applied_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'notes': self.notes,
            'interview_date': self.interview_date.isoformat() if self.interview_date else None,
        }
