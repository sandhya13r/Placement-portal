import os
from flask import Flask, send_from_directory, request, jsonify
from config import Config
from extensions import db, jwt, cache, mail, celery, init_celery
from models import User


def create_app():
    app = Flask(__name__, template_folder='templates', static_folder='../frontend/src')
    app.config.from_object(Config)

    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Init extensions
    db.init_app(app)
    jwt.init_app(app)
    cache.init_app(app)
    mail.init_app(app)
    init_celery(app, celery)

    # CORS headers for all responses
    @app.after_request
    def add_cors_headers(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        return response

    @app.before_request
    def handle_options():
        if request.method == 'OPTIONS':
            resp = jsonify({'ok': True})
            resp.headers['Access-Control-Allow-Origin'] = '*'
            resp.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
            resp.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            return resp, 200

    # Register blueprints
    from routes.auth import auth_bp
    from routes.admin import admin_bp
    from routes.company import company_bp
    from routes.student import student_bp
    from routes.drives import drives_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(company_bp, url_prefix='/api/company')
    app.register_blueprint(student_bp, url_prefix='/api/student')
    app.register_blueprint(drives_bp, url_prefix='/api/drives')

    with app.app_context():
        db.create_all()
        seed_admin(app)

    # Serve uploaded files (resumes)
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    # Serve Vue frontend
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        frontend_dir = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'src')
        if path and os.path.exists(os.path.join(frontend_dir, path)):
            return send_from_directory(frontend_dir, path)
        return send_from_directory(frontend_dir, 'index.html')

    return app


def seed_admin(app):
    from config import Config
    admin = User.query.filter_by(role='admin').first()
    if not admin:
        admin = User(email=Config.ADMIN_EMAIL, role='admin')
        admin.set_password(Config.ADMIN_PASSWORD)
        db.session.add(admin)
        db.session.commit()
        print(f"[SEED] Admin created: {Config.ADMIN_EMAIL} / {Config.ADMIN_PASSWORD}")


app = create_app()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
