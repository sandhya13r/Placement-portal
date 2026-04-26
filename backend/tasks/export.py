import csv
import io
import os
from extensions import celery, mail
from flask_mail import Message


@celery.task(name='tasks.export.export_student_csv')
def export_student_csv(student_id):
    from app import create_app
    app = create_app()
    with app.app_context():
        from models import StudentProfile, Application

        student = StudentProfile.query.get(student_id)
        if not student:
            return

        apps = Application.query.filter_by(student_id=student.id).order_by(Application.applied_at.desc()).all()

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(['Application ID', 'Student ID', 'Company Name', 'Drive Title',
                         'Package (LPA)', 'Job Location', 'Application Status', 'Applied Date', 'Updated Date'])

        for a in apps:
            writer.writerow([
                a.id,
                student.id,
                a.drive.company.company_name if a.drive and a.drive.company else '',
                a.drive.job_title if a.drive else '',
                a.drive.package_lpa if a.drive else '',
                a.drive.job_location if a.drive else '',
                a.status,
                a.applied_at.strftime('%Y-%m-%d'),
                a.updated_at.strftime('%Y-%m-%d'),
            ])

        csv_content = output.getvalue()

        # Save to uploads folder
        export_path = os.path.join(app.config['UPLOAD_FOLDER'], f'export_student_{student_id}.csv')
        with open(export_path, 'w') as f:
            f.write(csv_content)

        # Email to student
        try:
            msg = Message(
                subject='Placement Portal: Your Application Export is Ready',
                recipients=[student.user.email],
                body=f"Hi {student.full_name},\n\nYour placement application history CSV export is attached.\n\nRegards,\nPlacement Cell",
                attachments=[('application_history.csv', 'text/csv', csv_content)]
            )
            mail.send(msg)
        except Exception as e:
            print(f'[Export] Mail failed: {e}')

        print(f'[Export] CSV export done for student {student_id}')
        return export_path
