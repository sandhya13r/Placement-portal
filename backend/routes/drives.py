from flask import Blueprint, jsonify, request
from extensions import cache
from models import PlacementDrive

drives_bp = Blueprint('drives', __name__)


@drives_bp.route('/', methods=['GET'])
def list_approved_drives():
    cached = cache.get('approved_drives')
    if cached:
        return jsonify(cached), 200
    drives = PlacementDrive.query.filter_by(status='approved').order_by(
        PlacementDrive.application_deadline
    ).all()
    result = [d.to_dict() for d in drives]
    cache.set('approved_drives', result, timeout=300)
    return jsonify(result), 200


@drives_bp.route('/<int:drive_id>', methods=['GET'])
def get_drive(drive_id):
    drive = PlacementDrive.query.get_or_404(drive_id)
    return jsonify(drive.to_dict()), 200
