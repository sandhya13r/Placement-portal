from extensions import celery, mail
from flask_mail import Message
from models import PlacementDrive, Application, StudentProfile
from datetime import datetime, timedelta
import requests
import os


@celery.task(name='tasks.reminders.send_daily_reminders')
def send_daily_reminders():
    from app import create_app
    app = create_app()
    with app.app_context():
        tomorrow = datetime.utcnow() + timedelta(days=1)
        upcoming = PlacementDrive.query.filter(
            PlacementDrive.status == 'approved',
            PlacementDrive.application_deadline >= datetime.utcnow(),
            PlacementDrive.application_deadline <= tomorrow + timedelta(days=3)
        ).all()

        if not upcoming:
            print('[Reminders] No upcoming deadlines found')
            return

        students = StudentProfile.query.join(StudentProfile.user).filter_by(is_blacklisted=False, is_active=True).all()

        for student in students:
            applied_ids = {a.drive_id for a in student.applications}
            eligible_upcoming = []
            for drive in upcoming:
                if drive.id not in applied_ids:
                    eligible_upcoming.append(drive)

            if not eligible_upcoming:
                continue

            body_lines = [f"Hi {student.full_name},\n\nYou have upcoming placement drive deadlines:\n"]
            for d in eligible_upcoming:
                days_left = (d.application_deadline - datetime.utcnow()).days
                body_lines.append(f"  - {d.job_title} at {d.company.company_name} — deadline in {days_left} day(s)")
            body_lines.append("\nLog in to the Placement Portal to apply!\n\nRegards,\nPlacement Cell")

            try:
                msg = Message(
                    subject='Placement Portal: Upcoming Drive Deadlines',
                    recipients=[student.user.email],
                    body='\n'.join(body_lines)
                )
                mail.send(msg)
            except Exception as e:
                print(f'[Reminders] Mail failed for {student.user.email}: {e}')

            # Google Chat Webhook (if configured)
            webhook = os.environ.get('GOOGLE_CHAT_WEBHOOK', '')
            if webhook:
                try:
                    requests.post(webhook, json={'text': '\n'.join(body_lines)})
                except Exception as e:
                    print(f'[Reminders] Webhook failed: {e}')

        print(f'[Reminders] Sent reminders for {len(upcoming)} drives')
