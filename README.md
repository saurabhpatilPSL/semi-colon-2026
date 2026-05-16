# POC to Scale Manager

A lightweight MVP web app for managing POCs from idea intake to scaled delivery.

## Open The App

The local server is running at:

```text
http://127.0.0.1:5500/
```

If the server is not running later, open PowerShell in this folder and run:

```powershell
python server.py
```

Then open the same URL in your browser.

Keep this PowerShell window open while using the app. If you press `Ctrl + C`, the app server stops.

## Implemented Modules

- Dashboard with total POCs, scaled count, projected ROI, and average adoption
- POC intake form
- Stage-gate pipeline
- ROI/KPI tracker
- Decision panel: Go, Improve, Stop, Scale
- Handoff playbook generator
- Export handoff playbook as text
- Export selected POC details as JSON
- Save full portfolio into `poc_data.json` in this folder
- Export portfolio data as JSON, DOC, or PDF
- Import portfolio backup from JSON
- Local browser storage for data persistence
- Demo data reset option

## Workflow Covered

1. Idea Intake
2. Approved
3. Limited Pilot
4. ROI Review
5. Scale Readiness
6. Delivery Handoff
7. Scaled
8. Stopped

## Notes

This is a local MVP. Data is stored in two places:

- Browser `localStorage`
- `poc_data.json` in this same project folder

Use `Save File` to update the same `poc_data.json` file. This avoids creating a new backup JSON file each time.

Use `Export Data` when you want a separate report/download. Choose one of:

- `JSON`: raw backup data for restore/import
- `DOC`: Word-readable portfolio report
- `PDF`: PDF portfolio report

If data disappears because the app is opened from a different browser, URL, or machine, use `Import Data` to restore a JSON backup.

Main saved data file:

```text
C:\Users\swati_prajapati\Downloads\semicolons 2026\poc_data.json
```
