from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_caching import Cache
from flask_mail import Mail
from celery import Celery

db = SQLAlchemy()
jwt = JWTManager()
cache = Cache()
mail = Mail()
celery = Celery()


def init_celery(app, celery):
    celery.conf.update(
        broker_url=app.config['CELERY_BROKER_URL'],
        result_backend=app.config['CELERY_RESULT_BACKEND'],
        timezone='Asia/Kolkata',
        beat_schedule={
            'daily-reminders': {
                'task': 'tasks.reminders.send_daily_reminders',
                'schedule': 3600 * 24,  # every 24 hours
            },
            'monthly-report': {
                'task': 'tasks.report.send_monthly_report',
                'schedule': 3600 * 24 * 30,  # approx monthly
            },
        },
    )

    class ContextTask(celery.Task):
        def __call__(self, *args, **kwargs):
            with app.app_context():
                return self.run(*args, **kwargs)

    celery.Task = ContextTask
    return celery
