from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db, cache
from models import User, CompanyProfile, StudentProfile, PlacementDrive, Application
from functools import wraps

admin_bp = Blueprint('admin', __name__)


def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def dashboard():
    stats = cache.get('admin_dashboard_stats')
    if not stats:
        stats = {
            'total_students': StudentProfile.query.count(),
            'total_companies': CompanyProfile.query.count(),
            'total_drives': PlacementDrive.query.count(),
            'pending_companies': CompanyProfile.query.filter_by(approval_status='pending').count(),
            'pending_drives': PlacementDrive.query.filter_by(status='pending').count(),
            'total_applications': Application.query.count(),
            'selected_students': Application.query.filter_by(status='selected').count(),
            'approved_drives': PlacementDrive.query.filter_by(status='approved').count(),
        }
        cache.set('admin_dashboard_stats', stats, timeout=300)
    return jsonify(stats), 200


@admin_bp.route('/companies', methods=['GET'])
@admin_required
def list_companies():
    search = request.args.get('search', '')
    status = request.args.get('status', '')
    query = CompanyProfile.query
    if search:
        query = query.filter(CompanyProfile.company_name.ilike(f'%{search}%'))
    if status:
        query = query.filter_by(approval_status=status)
    companies = query.order_by(CompanyProfile.created_at.desc()).all()
    return jsonify([c.to_dict() for c in companies]), 200


@admin_bp.route('/companies/<int:company_id>/approve', methods=['PUT'])
@admin_required
def approve_company(company_id):
    company = CompanyProfile.query.get_or_404(company_id)
    action = request.get_json().get('action')
    if action not in ('approved', 'rejected'):
        return jsonify({'error': 'Invalid action'}), 400
    company.approval_status = action
    db.session.commit()
    cache.delete('admin_dashboard_stats')
    return jsonify({'message': f'Company {action}', 'company': company.to_dict()}), 200


@admin_bp.route('/companies/<int:company_id>/blacklist', methods=['PUT'])
@admin_required
def blacklist_company(company_id):
    company = CompanyProfile.query.get_or_404(company_id)
    data = request.get_json()
    company.user.is_blacklisted = data.get('blacklisted', True)
    db.session.commit()
    return jsonify({'message': 'Company status updated'}), 200


@admin_bp.route('/companies/<int:company_id>', methods=['GET'])
@admin_required
def get_company(company_id):
    company = CompanyProfile.query.get_or_404(company_id)
    drives = [d.to_dict() for d in company.drives]
    return jsonify({'company': company.to_dict(), 'drives': drives}), 200


@admin_bp.route('/students', methods=['GET'])
@admin_required
def list_students():
    search = request.args.get('search', '')
    branch = request.args.get('branch', '')
    query = StudentProfile.query
    if search:
        query = query.filter(
            (StudentProfile.full_name.ilike(f'%{search}%')) |
            (StudentProfile.roll_number.ilike(f'%{search}%'))
        )
    if branch:
        query = query.filter_by(branch=branch)
    students = query.order_by(StudentProfile.created_at.desc()).all()
    return jsonify([s.to_dict() for s in students]), 200


@admin_bp.route('/students/<int:student_id>/blacklist', methods=['PUT'])
@admin_required
def blacklist_student(student_id):
    student = StudentProfile.query.get_or_404(student_id)
    data = request.get_json()
    student.user.is_blacklisted = data.get('blacklisted', True)
    db.session.commit()
    return jsonify({'message': 'Student status updated'}), 200


@admin_bp.route('/students/<int:student_id>', methods=['GET'])
@admin_required
def get_student(student_id):
    student = StudentProfile.query.get_or_404(student_id)
    apps = [a.to_dict() for a in student.applications]
    return jsonify({'student': student.to_dict(), 'applications': apps}), 200


@admin_bp.route('/drives', methods=['GET'])
@admin_required
def list_drives():
    status = request.args.get('status', '')
    query = PlacementDrive.query
    if status:
        query = query.filter_by(status=status)
    drives = query.order_by(PlacementDrive.created_at.desc()).all()
    return jsonify([d.to_dict() for d in drives]), 200


@admin_bp.route('/drives/<int:drive_id>/approve', methods=['PUT'])
@admin_required
def approve_drive(drive_id):
    drive = PlacementDrive.query.get_or_404(drive_id)
    action = request.get_json().get('action')
    if action not in ('approved', 'rejected'):
        return jsonify({'error': 'Invalid action'}), 400
    drive.status = action
    db.session.commit()
    cache.delete('admin_dashboard_stats')
    cache.delete('approved_drives')
    return jsonify({'message': f'Drive {action}', 'drive': drive.to_dict()}), 200


@admin_bp.route('/applications', methods=['GET'])
@admin_required
def list_applications():
    apps = Application.query.order_by(Application.applied_at.desc()).all()
    return jsonify([a.to_dict() for a in apps]), 200


@admin_bp.route('/stats/monthly', methods=['GET'])
@admin_required
def monthly_stats():
    from sqlalchemy import extract
    from datetime import datetime
    current_month = datetime.utcnow().month
    current_year = datetime.utcnow().year

    drives_this_month = PlacementDrive.query.filter(
        extract('month', PlacementDrive.created_at) == current_month,
        extract('year', PlacementDrive.created_at) == current_year
    ).count()

    apps_this_month = Application.query.filter(
        extract('month', Application.applied_at) == current_month,
        extract('year', Application.applied_at) == current_year
    ).count()

    selected_this_month = Application.query.filter(
        extract('month', Application.applied_at) == current_month,
        extract('year', Application.applied_at) == current_year,
        Application.status == 'selected'
    ).count()

    return jsonify({
        'drives_this_month': drives_this_month,
        'applications_this_month': apps_this_month,
        'selected_this_month': selected_this_month,
        'month': current_month,
        'year': current_year
    }), 200
