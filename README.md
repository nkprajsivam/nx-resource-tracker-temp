# NX Resource Scheduler

A local website prototype for daily project-wise resource scheduling.

## Temporary GitHub publishing

This repository can be published temporarily as a static prototype, including through GitHub Pages. The seeded resource, vehicle, project, and entry-permit records are anonymized sample data.

Do not enter real employee details, vehicle numbers, customer names, site names, passwords, or attachments into a public GitHub Pages copy. The app stores demo data in browser local storage, so every browser has its own local copy and there is no server-side access control.

## Open the prototype

Open `index.html` in a browser, or serve the folder with a simple web server. The current version stores data in browser local storage.

Demo accounts:

- Administrator: `manager@nx.local` / `manager123`
- Project Coordinator: `coordinator@nx.local` / `coordinator123`
- Project Manager: `pm@nx.local` / `pm12345`
- Engineer: `engineer@nx.local` / `engineer123`

## Current website workflows

- Purple welcome/sign-in page with company logo and animated resource-management background.
- Email/password sign in, sign up, sign out, and forgot-password prototype flow.
- Left-side module navigation with separate pages for Dashboard, Today Board, Project Planner, Project Setup, Move Resource, Resources, Resource Requests, Profiles, Engineer View, History, and Settings.
- Role-based profiles for Administrator, Coordinator, Manager, Engineer, and Technician.
- Administrator-managed login profiles with linked resources, module/action permissions, 3-day temporary passwords, and first-sign-on password change.
- Profile password change with a simple captcha check.
- Dashboard command-center view with clickable utilization, resource status, department mix, project deployment map, vehicle matrix, risk, request, and shift details.
- Daily schedule date navigation.
- Schedule a Resource modal for assigning multiple technicians plus an engineer across a from-date/to-date range, with reporting manager, project contact, client contact, shift, shift time, vehicle number, site location, project activities, and required tools.
- Project-Wise Resource Scheduling board showing who is assigned to each site/project.
- Project Coordinator and Administrator can drag engineers or technicians between Project Planner columns to update the selected day's assignment.
- Project Planner PDF export with customizable report fields, company logo, same-page My Demo Project Planner email preparation with the PDF attached, and same-page profile invite email preparation for new login profiles.
- Add, edit, and delete projects.
- Move a resource from one project to another for the selected day.
- People Directory opens the Resource Master popup for manager-side add, edit, and delete of resources, including full name, staff ID, phone number, email ID, department, and designation.
- Resource Request page for project managers to request technicians and engineers with activity, date, time, shift type, location, project name, required counts, client name, and scope document filename.
- Project managers can view/search schedules and export the Project Planner PDF, but cannot edit or delete scheduler data.
- Engineer portal showing the selected engineer's daily and weekly schedule.
- Engineer update form for availability, leave, project issues, or vehicle issues.
- Filters for department, status, project, and resource search.
- Settings page for filters, CSV export, JSON backup/restore, demo reset, and activity history access based on permissions.

## Seed data

The demo schedule uses anonymized sample records for:

- ICT
- Security Systems
- Pre-Sales
- PMO

## Important limitation

This is currently a static website prototype. It is good for workflow review and UI testing, but it is not yet a shared multi-user system. If different managers and engineers open this file on different computers, each browser will have its own local copy of the data.

The demo login stores prototype users in browser local storage, file attachments store the selected filename only, temporary passwords are visible to the local administrator, and same-page email send is recorded as a prototype action. Real email sending requires a backend email API or SMTP service. Do not use this password, attachment, or email approach in production.

For production use, move the same workflow to a web app with a backend database and authentication.
