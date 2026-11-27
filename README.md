# CampusDesk — Student Registration & Management App

A responsive React application built for the Week 2 internship task.

## Features
- Register students with name, email, phone, course and academic year
- View all student records in a dashboard
- Search by student name, email, ID or course
- Filter records by course
- Edit existing student details
- Delete records with a confirmation prompt
- Form validation and duplicate-email prevention
- Automatically save data in browser LocalStorage
- Export the currently displayed records as CSV
- Responsive layout for desktop, tablet and mobile

## Requirements
- Node.js (LTS recommended)
- VS Code (recommended)

## Run the project
1. Extract the ZIP file.
2. Open the extracted `week2_student_management` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Build check
Run `npm run build` to create a production build in the `dist` folder.

## Data note
Student records are saved in the browser's LocalStorage. This is a front-end demonstration project and does not use a backend database. Data stays in the same browser on the same device unless browser site data is cleared.

## GitHub
Upload the project source files and folders to the root of your GitHub repository. Do not upload `node_modules` or `dist`.
