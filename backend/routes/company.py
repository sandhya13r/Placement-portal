from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, cache
from models import User, CompanyProfile, PlacementDrive, Application
from functools import wraps
from datetime import datetime

company_bp = Blueprint('company', __name__)


def company_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role != 'company':
            return jsonify({'error': 'Company access required'}), 403
        company = CompanyProfile.query.filter_by(user_id=user_id).first()
        if not company or company.approval_status != 'approved':
            return jsonify({'error': 'Company not approved yet'}), 403
        return fn(*args, **kwargs, company=company)
    return wrapper


@company_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    company = CompanyProfile.query.filter_by(user_id=user_id).first_or_404()
    return jsonify(company.to_dict()), 200


@company_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    company = CompanyProfile.query.filter_by(user_id=user_id).first_or_404()
    data = request.get_json()
    for field in ['company_name', 'hr_contact', 'hr_phone', 'website', 'description', 'industry']:
        if field in data:
            setattr(company, field, data[field])
    db.session.commit()
    return jsonify(company.to_dict()), 200


@company_bp.route('/dashboard', methods=['GET'])
@company_required
def dashboard(company):
    drives = PlacementDrive.query.filter_by(company_id=company.id).all()
    drives_data = []
    for d in drives:
        dd = d.to_dict()
        dd['applicant_count'] = Application.query.filter_by(drive_id=d.id).count()
        dd['shortlisted'] = Application.query.filter_by(drive_id=d.id, status='shortlisted').count()
        dd['selected'] = Application.query.filter_by(drive_id=d.id, status='selected').count()
        drives_data.append(dd)
    return jsonify({
        'company': company.to_dict(),
        'drives': drives_data,
        'total_drives': len(drives),
        'total_applicants': sum(d['applicant_count'] for d in drives_data)
    }), 200


@company_bp.route('/drives', methods=['POST'])
@company_required
def create_drive(company):
    data = request.get_json()
    required = ['job_title', 'application_deadline']
    if not all(k in data for k in required):
        return jsonify({'error': 'Job title and deadline are required'}), 400

    drive = PlacementDrive(
        company_id=company.id,
        job_title=data['job_title'],
        job_description=data.get('job_description'),
        package_lpa=data.get('package_lpa'),
        job_location=data.get('job_location'),
        job_type=data.get('job_type', 'Full-time'),
        required_branch=data.get('required_branch', 'All'),
        required_cgpa=data.get('required_cgpa', 0.0),
        required_year=data.get('required_year'),
        application_deadline=datetime.fromisoformat(data['application_deadline']),
        drive_date=datetime.fromisoformat(data['drive_date']) if data.get('drive_date') else None,
        status='pending'
    )
    db.session.add(drive)
    db.session.commit()
    cache.delete('approved_drives')
    return jsonify({'message': 'Drive submitted for admin approval', 'drive': drive.to_dict()}), 201


@company_bp.route('/drives', methods=['GET'])
@company_required
def list_drives(company):
    drives = PlacementDrive.query.filter_by(company_id=company.id).order_by(PlacementDrive.created_at.desc()).all()
    return jsonify([d.to_dict() for d in drives]), 200


@company_bp.route('/drives/<int:drive_id>', methods=['PUT'])
@company_required
def update_drive(company, drive_id):
    drive = PlacementDrive.query.filter_by(id=drive_id, company_id=company.id).first_or_404()
    if drive.status == 'approved':
        return jsonify({'error': 'Cannot edit an approved drive'}), 400
    data = request.get_json()
    for field in ['job_title', 'job_description', 'package_lpa', 'job_location', 'job_type',
                  'required_branch', 'required_cgpa', 'required_year']:
        if field in data:
            setattr(drive, field, data[field])
    if 'application_deadline' in data:
        drive.application_deadline = datetime.fromisoformat(data['application_deadline'])
    if 'drive_date' in data:
        drive.drive_date = datetime.fromisoformat(data['drive_date'])
    db.session.commit()
    return jsonify(drive.to_dict()), 200


@company_bp.route('/drives/<int:drive_id>/close', methods=['PUT'])
@company_required
def close_drive(company, drive_id):
    drive = PlacementDrive.query.filter_by(id=drive_id, company_id=company.id).first_or_404()
    drive.status = 'closed'
    db.session.commit()
    cache.delete('approved_drives')
    return jsonify({'message': 'Drive closed'}), 200


@company_bp.route('/drives/<int:drive_id>/applications', methods=['GET'])
@company_required
def drive_applications(company, drive_id):
    drive = PlacementDrive.query.filter_by(id=drive_id, company_id=company.id).first_or_404()
    status_filter = request.args.get('status', '')
    query = Application.query.filter_by(drive_id=drive.id)
    if status_filter:
        query = query.filter_by(status=status_filter)
    apps = query.order_by(Application.applied_at.desc()).all()
    return jsonify([a.to_dict() for a in apps]), 200


@company_bp.route('/applications/<int:app_id>/status', methods=['PUT'])
@company_required
def update_application_status(company, app_id):
    app_obj = Application.query.get_or_404(app_id)
    if app_obj.drive.company_id != company.id:
        return jsonify({'error': 'Unauthorized'}), 403
    data = request.get_json()
    valid_statuses = ['applied', 'shortlisted', 'selected', 'rejected']
    if data.get('status') not in valid_statuses:
        return jsonify({'error': 'Invalid status'}), 400
    app_obj.status = data['status']
    if data.get('notes'):
        app_obj.notes = data['notes']
    if data.get('interview_date'):
        app_obj.interview_date = datetime.fromisoformat(data['interview_date'])
    db.session.commit()
    return jsonify({'message': 'Status updated', 'application': app_obj.to_dict()}), 200
