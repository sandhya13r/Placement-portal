from extensions import celery, mail
from flask_mail import Message
from datetime import datetime
from sqlalchemy import extract


@celery.task(name='tasks.report.send_monthly_report')
def send_monthly_report():
    from app import create_app
    app = create_app()
    with app.app_context():
        from models import PlacementDrive, Application, StudentProfile, CompanyProfile
        from config import Config

        now = datetime.utcnow()
        month = now.month
        year = now.year
        month_name = now.strftime('%B %Y')

        drives = PlacementDrive.query.filter(
            extract('month', PlacementDrive.created_at) == month,
            extract('year', PlacementDrive.created_at) == year
        ).all()

        apps = Application.query.filter(
            extract('month', Application.applied_at) == month,
            extract('year', Application.applied_at) == year
        ).all()

        selected = [a for a in apps if a.status == 'selected']
        shortlisted = [a for a in apps if a.status == 'shortlisted']

        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {{ font-family: Arial, sans-serif; margin: 30px; color: #333; }}
            h1 {{ color: #2c3e50; }}
            h2 {{ color: #2980b9; border-bottom: 2px solid #2980b9; padding-bottom: 6px; }}
            table {{ width: 100%; border-collapse: collapse; margin-top: 12px; }}
            th {{ background: #2980b9; color: white; padding: 10px; text-align: left; }}
            td {{ padding: 8px 10px; border-bottom: 1px solid #eee; }}
            tr:nth-child(even) {{ background: #f7f7f7; }}
            .stat {{ display: inline-block; background: #eaf2fb; border-left: 4px solid #2980b9;
                     padding: 12px 20px; margin: 8px; border-radius: 4px; min-width: 150px; }}
            .stat-val {{ font-size: 28px; font-weight: bold; color: #2980b9; }}
            .stat-label {{ font-size: 13px; color: #666; }}
          </style>
        </head>
        <body>
          <h1>Monthly Placement Activity Report</h1>
          <p><strong>Period:</strong> {month_name}</p>
          <p><strong>Generated on:</strong> {now.strftime('%d %B %Y, %I:%M %p')} UTC</p>

          <h2>Summary</h2>
          <div>
            <div class="stat"><div class="stat-val">{len(drives)}</div><div class="stat-label">Drives Created</div></div>
            <div class="stat"><div class="stat-val">{len(apps)}</div><div class="stat-label">Applications Received</div></div>
            <div class="stat"><div class="stat-val">{len(shortlisted)}</div><div class="stat-label">Shortlisted</div></div>
            <div class="stat"><div class="stat-val">{len(selected)}</div><div class="stat-label">Selected</div></div>
            <div class="stat"><div class="stat-val">{StudentProfile.query.count()}</div><div class="stat-label">Total Students</div></div>
            <div class="stat"><div class="stat-val">{CompanyProfile.query.filter_by(approval_status='approved').count()}</div><div class="stat-label">Active Companies</div></div>
          </div>

          <h2>Placement Drives This Month</h2>
          <table>
            <tr><th>Company</th><th>Job Title</th><th>Package (LPA)</th><th>Status</th><th>Applicants</th></tr>
            {''.join(f"<tr><td>{d.company.company_name}</td><td>{d.job_title}</td><td>{d.package_lpa or 'N/A'}</td><td>{d.status}</td><td>{len(d.applications)}</td></tr>" for d in drives) or '<tr><td colspan="5">No drives this month</td></tr>'}
          </table>

          <h2>Selected Students</h2>
          <table>
            <tr><th>Student</th><th>Company</th><th>Role</th><th>Date</th></tr>
            {''.join(f"<tr><td>{a.student.full_name}</td><td>{a.drive.company.company_name}</td><td>{a.drive.job_title}</td><td>{a.applied_at.strftime('%d %b')}</td></tr>" for a in selected) or '<tr><td colspan="4">No selections this month</td></tr>'}
          </table>

          <br><p style="color:#999;font-size:12px;">This is an automated monthly report from the Placement Portal.</p>
        </body>
        </html>
        """

        try:
            msg = Message(
                subject=f'Placement Portal: Monthly Report — {month_name}',
                recipients=[Config.ADMIN_EMAIL],
                html=html
            )
            mail.send(msg)
            print(f'[Report] Monthly report sent for {month_name}')
        except Exception as e:
            print(f'[Report] Failed to send monthly report: {e}')
