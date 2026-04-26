import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from extensions import db
from models import User, CompanyProfile, StudentProfile

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register/student', methods=['POST'])
def register_student():
    data = request.get_json()
    required = ['email', 'password', 'full_name']
    if not all(k in data for k in required):
        return jsonify({'error': 'Missing required fields'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(email=data['email'], role='student')
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()

    profile = StudentProfile(
        user_id=user.id,
        full_name=data['full_name'],
        roll_number=data.get('roll_number'),
        branch=data.get('branch'),
        year=data.get('year'),
        cgpa=data.get('cgpa', 0.0),
        phone=data.get('phone')
    )
    db.session.add(profile)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({'token': token, 'user': user.to_dict(), 'profile': profile.to_dict()}), 201


@auth_bp.route('/register/company', methods=['POST'])
def register_company():
    data = request.get_json()
    required = ['email', 'password', 'company_name']
    if not all(k in data for k in required):
        return jsonify({'error': 'Missing required fields'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(email=data['email'], role='company')
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()

    profile = CompanyProfile(
        user_id=user.id,
        company_name=data['company_name'],
        hr_contact=data.get('hr_contact'),
        hr_phone=data.get('hr_phone'),
        website=data.get('website'),
        description=data.get('description'),
        industry=data.get('industry')
    )
    db.session.add(profile)
    db.session.commit()

    return jsonify({'message': 'Registration submitted. Awaiting admin approval.', 'user': user.to_dict()}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password required'}), 400

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    if user.is_blacklisted:
        return jsonify({'error': 'Account has been blacklisted. Contact admin.'}), 403

    if not user.is_active:
        return jsonify({'error': 'Account is deactivated. Contact admin.'}), 403

    if user.role == 'company':
        profile = CompanyProfile.query.filter_by(user_id=user.id).first()
        if profile and profile.approval_status != 'approved':
            return jsonify({'error': 'Company not yet approved by admin.', 'approval_status': profile.approval_status}), 403

    token = create_access_token(identity=str(user.id))
    profile_data = None
    if user.role == 'company' and user.company_profile:
        profile_data = user.company_profile.to_dict()
    elif user.role == 'student' and user.student_profile:
        profile_data = user.student_profile.to_dict()

    return jsonify({'token': token, 'user': user.to_dict(), 'profile': profile_data}), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    profile_data = None
    if user.role == 'company' and user.company_profile:
        profile_data = user.company_profile.to_dict()
    elif user.role == 'student' and user.student_profile:
        profile_data = user.student_profile.to_dict()

    return jsonify({'user': user.to_dict(), 'profile': profile_data}), 200


@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    data = request.get_json()
    if not user.check_password(data.get('old_password', '')):
        return jsonify({'error': 'Current password is incorrect'}), 400
    user.set_password(data['new_password'])
    db.session.commit()
    return jsonify({'message': 'Password updated'}), 200
