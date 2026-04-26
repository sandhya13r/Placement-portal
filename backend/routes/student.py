import os
import csv
import io
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from extensions import db
from models import User, StudentProfile, PlacementDrive, Application
from functools import wraps

student_bp = Blueprint('student', __name__)


def student_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role != 'student':
            return jsonify({'error': 'Student access required'}), 403
        student = StudentProfile.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'error': 'Student profile not found'}), 404
        if student.user.is_blacklisted:
            return jsonify({'error': 'Your account has been blacklisted'}), 403
        return fn(*args, **kwargs, student=student)
    return wrapper


@student_bp.route('/profile', methods=['GET'])
@student_required
def get_profile(student):
    return jsonify(student.to_dict()), 200


@student_bp.route('/profile', methods=['PUT'])
@student_required
def update_profile(student):
    data = request.get_json()
    for field in ['full_name', 'roll_number', 'branch', 'year', 'cgpa', 'phone', 'skills', 'bio']:
        if field in data:
            setattr(student, field, data[field])
    db.session.commit()
    return jsonify(student.to_dict()), 200


@student_bp.route('/resume', methods=['POST'])
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or user.role != 'student':
        return jsonify({'error': 'Student access required'}), 403

    student = StudentProfile.query.filter_by(user_id=user_id).first()
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    if 'resume' not in request.files:
        return jsonify({'error': 'No file provided. Field name must be "resume"'}), 400

    file = request.files['resume']
    if not file or file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if '.' not in file.filename:
        return jsonify({'error': 'File must have an extension (.pdf, .doc, .docx)'}), 400

    ext = file.filename.rsplit('.', 1)[-1].lower()
    allowed = current_app.config.get('ALLOWED_EXTENSIONS', {'pdf', 'doc', 'docx'})
    if ext not in allowed:
        return jsonify({'error': f'Only PDF, DOC, DOCX allowed. Got: .{ext}'}), 400

    safe_name = secure_filename(file.filename)
    filename = f"student_{student.id}_{safe_name}"
    upload_dir = current_app.config['UPLOAD_FOLDER']
    os.makedirs(upload_dir, exist_ok=True)
    save_path = os.path.join(upload_dir, filename)

    try:
        file.save(save_path)
    except Exception as e:
        return jsonify({'error': f'Failed to save file: {str(e)}'}), 500

    student.resume_path = filename
    db.session.commit()
    return jsonify({'message': 'Resume uploaded successfully', 'resume_path': filename}), 200


@student_bp.route('/dashboard', methods=['GET'])
@student_required
def dashboard(student):
    approved_drives = PlacementDrive.query.filter_by(status='approved').all()
    my_drive_ids = {a.drive_id for a in student.applications}
    drives_data = []
    for d in approved_drives:
        dd = d.to_dict()
        dd['already_applied'] = d.id in my_drive_ids
        dd['eligible'] = _check_eligibility(student, d)
        drives_data.append(dd)
    return jsonify({
        'student': student.to_dict(),
        'available_drives': len(approved_drives),
        'my_applications': len(student.applications),
        'selected_count': sum(1 for a in student.applications if a.status == 'selected'),
        'drives': drives_data
    }), 200


@student_bp.route('/drives', methods=['GET'])
@student_required
def list_drives(student):
    search = request.args.get('search', '')
    my_drive_ids = {a.drive_id for a in student.applications}
    query = PlacementDrive.query.filter_by(status='approved')
    if search:
        query = query.filter(
            PlacementDrive.job_title.ilike(f'%{search}%') |
            PlacementDrive.job_description.ilike(f'%{search}%')
        )
    drives = query.order_by(PlacementDrive.application_deadline).all()
    result = []
    for d in drives:
        dd = d.to_dict()
        dd['already_applied'] = d.id in my_drive_ids
        dd['eligible'] = _check_eligibility(student, d)
        result.append(dd)
    return jsonify(result), 200


@student_bp.route('/drives/<int:drive_id>/apply', methods=['POST'])
@student_required
def apply_drive(student, drive_id):
    drive = PlacementDrive.query.filter_by(id=drive_id, status='approved').first_or_404()
    existing = Application.query.filter_by(student_id=student.id, drive_id=drive_id).first()
    if existing:
        return jsonify({'error': 'Already applied to this drive'}), 409
    from datetime import datetime
    if drive.application_deadline and datetime.utcnow() > drive.application_deadline:
        return jsonify({'error': 'Application deadline has passed'}), 400
    eligible, reason = _check_eligibility(student, drive, with_reason=True)
    if not eligible:
        return jsonify({'error': f'Not eligible: {reason}'}), 400
    app_obj = Application(student_id=student.id, drive_id=drive_id, status='applied')
    db.session.add(app_obj)
    db.session.commit()
    return jsonify({'message': 'Application submitted successfully', 'application': app_obj.to_dict()}), 201


@student_bp.route('/applications', methods=['GET'])
@student_required
def my_applications(student):
    apps = Application.query.filter_by(student_id=student.id).order_by(Application.applied_at.desc()).all()
    return jsonify([a.to_dict() for a in apps]), 200


@student_bp.route('/applications/export', methods=['GET'])
@student_required
def export_applications(student):
    try:
        from tasks.export import export_student_csv
        task = export_student_csv.delay(student.id)
        return jsonify({'message': 'Export started! You will receive an email with the CSV shortly.', 'task_id': task.id}), 202
    except Exception:
        apps = Application.query.filter_by(student_id=student.id).order_by(Application.applied_at.desc()).all()
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(['Application ID', 'Student ID', 'Company Name', 'Drive Title',
                         'Package (LPA)', 'Job Location', 'Status', 'Applied Date', 'Updated Date'])
        for a in apps:
            writer.writerow([
                a.id, student.id,
                a.drive.company.company_name if a.drive and a.drive.company else '',
                a.drive.job_title if a.drive else '',
                a.drive.package_lpa if a.drive else '',
                a.drive.job_location if a.drive else '',
                a.status,
                a.applied_at.strftime('%Y-%m-%d'),
                a.updated_at.strftime('%Y-%m-%d'),
            ])
        output.seek(0)
        return jsonify({'message': 'Export ready', 'csv': output.getvalue()}), 200


@student_bp.route('/history', methods=['GET'])
@student_required
def placement_history(student):
    apps = Application.query.filter_by(student_id=student.id).order_by(Application.applied_at.desc()).all()
    history = []
    for a in apps:
        history.append({
            'drive_id': a.drive_id,
            'company': a.drive.company.company_name if a.drive and a.drive.company else '',
            'job_title': a.drive.job_title if a.drive else '',
            'applied_at': a.applied_at.isoformat(),
            'status': a.status,
            'interview_date': a.interview_date.isoformat() if a.interview_date else None,
            'package_lpa': a.drive.package_lpa if a.drive else None,
        })
    return jsonify(history), 200


def _check_eligibility(student, drive, with_reason=False):
    reasons = []
    if drive.required_cgpa and student.cgpa < drive.required_cgpa:
        reasons.append(f'CGPA {student.cgpa} < required {drive.required_cgpa}')
    if drive.required_branch and drive.required_branch.lower() not in ('all', ''):
        allowed = [b.strip().lower() for b in drive.required_branch.split(',')]
        if student.branch and student.branch.lower() not in allowed:
            reasons.append(f'Branch {student.branch} not in {drive.required_branch}')
    if drive.required_year and student.year and student.year != drive.required_year:
        reasons.append(f'Year {student.year} != required {drive.required_year}')
    eligible = len(reasons) == 0
    if with_reason:
        return eligible, '; '.join(reasons) if reasons else ''
    return eligible
