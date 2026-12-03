# CA Prep Hub

A student-first planner for CA Foundation and CA Intermediate preparation.

## Current MVP features
- Course-specific subject selection
- Chapter-wise syllabus tracker with per-subject completion percentages
- Add, complete and remove custom chapters/topics
- Study profile (exam date, daily hours, weakest subject)
- Generate a rolling 30-day CA Edge timetable with a 6-hour daily minimum
- Protect 3 hours for recent-test analysis, 1 hour for upcoming-test preparation, and 1 hour for law writing practice
- Allocate remaining time adaptively between unfinished backlog and the weakest subject
- Carry unfinished sessions forward as backlog during plan regeneration
- Add, view and delete coaching, self-study and mock tests
- Record test scores, weak chapters and post-test reflections
- View average test performance and revision priorities
- Import/export test schedules as CSV
- Mark study tasks complete
- Progress dashboard
- Browser-local persistence using LocalStorage

## Run locally
1. Install Node.js (LTS).
2. Download/clone this repository.
3. In the project folder run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite.

## CSV import format
Use a header row with these columns:

```csv
title,subject,date,time,type,chapters,marks
Chapter test 1,Accounting,2026-12-12,10:00,Coaching test,Chapters 1-4,100
```

Dates must use `YYYY-MM-DD`. Subject names must match the selected course. Import is intentionally simple in this MVP; avoid commas inside individual fields.

## Deploy
- Push the project to GitHub.
- Import the repository into Vercel, or use GitHub Pages with a suitable Vite deployment workflow.
- Build command: `npm run build`
- Output directory: `dist`

## Important notes
- This is an early MVP, not an official ICAI product.
- The CA Edge timetable uses transparent rules rather than AI: fixed test-review and law-writing blocks, a minimum six-hour day, and adaptive backlog/weak-subject allocation. Students should review and adjust the generated plan to fit coaching, health and personal commitments.
- Data is stored only in the current browser. Clearing browser storage will remove it. No account sync or cloud backup is included yet.
- Keep syllabus and subject structures updated against the applicable ICAI scheme and exam attempt.
- Only add material you own or are permitted to redistribute. Prefer links to official ICAI resources for copyrighted content.

## Planned next
- Better scheduling constraints and weekly rest days
- Test-preparation buffers and post-test analysis
- CSV parser that supports quoted commas and Excel templates
- Trend charts and subject-wise performance analysis
- PDF timetable export, reminders and optional cloud sync
- Automated tests for scheduling and import logic
