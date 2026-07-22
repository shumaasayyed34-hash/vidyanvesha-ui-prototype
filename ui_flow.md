# Vidyanvesha — NBA SAR Module: UI Flow & UX Specifications

This document outlines the current user interface (UI) flow of the **Vidyanvesha NBA SAR (Self Assessment Report) Prototype**, highlights proposed UI/UX improvements, and provides detailed instructions to run the project and manage the code workflow.

---

## 1. Current UI Flow Description

The Vidyanvesha NBA SAR module is structured as a single-page React application with a sidebar layout. It is designed to help faculty and administrators map NBA SAR criteria fields to data stored in the ERP database.

### 1.1. Sidebar Navigation
- **Product Branding**: Displays "Vidyanvesha — ERP Platform" at the top.
- **General Placeholders**: Dashboard, Students, Exams, Faculty.
- **NBA Accreditation Sub-section**:
  - **Mapping**: Active route for configuring criteria field mapping.
  - **Autofill Zone**: Placeholder route that will show auto-generated NBA-compliant tables once mappings are completed.

### 1.2. Main View: SAR Field Mapping (Criteria Dashboard)
- When **Mapping** is active:
  - Displays a grid of 10 card components representing the 10 NBA SAR criteria (e.g., Outcome-Based Curriculum, Students' Performance, Faculty Information, etc.).
  - Each card shows its Criterion number, name, total marks, and status/action button.
  - Currently, only **Criterion 4 — Students' Performance** (120 marks) is active and clickable.
  - Other criteria cards are faded (opacity 0.45) and display "Coming soon".

### 1.3. Criterion 4 Detail View (Mapping Dashboard)
- Clicking on Criterion 4 navigates to its mapping details page:
  - **Navigation**: Back button (`← Back`) to return to the Criteria Dashboard.
  - **Progress Bar**: A progress bar tracks the percentage of fields mapped and confirmed (e.g., `X / Y fields confirmed`).
  - **Tables Accordion**: Renders 8 data tables required by NBA Criterion 4:
    1. *Table 4A — Admission Details* (7-year span CAY to CAYm6)
    2. *Table 4C — Graduation in Stipulated Period* (LYG, LYGm1, LYGm2)
    3. *4.3 / 4.4 / 4.5 — Academic Performance* (Year 1, 2, 3)
    4. *4.6 — Placement, Higher Studies & Entrepreneurship*
    5. *4.7.1 — Professional Societies & Events*
    6. *4.7.2 — Student Participation in External Events*
    7. *4.7.3 — Department Publications*
    8. *4.7.4 — Student Research Publications*
  - **Columns**:
    - **Field**: The exact NBA-defined field name (e.g., `N — Sanctioned Intake`).
    - **Selected Source**: The current mapped option or "Not selected".
    - **Logic Preview**: A preview of the source database table (or "Manual input").
    - **Status/Action**: Displays a green `✓ Done` badge if confirmed, or a blue `Suggest` button to configure mapping.

### 1.4. Suggestions Modal
- Clicking **Suggest** on any field opens an overlay modal:
  - **Header**: Displays the field name and description.
  - **Options List**: Lists all possible ways to derive this field from the ERP database (defined in `FIELD_SUGGESTIONS` in `App.js`).
  - **Option Details**:
    - Radio button selector.
    - Title/Label of the option.
    - Confidence badge: **High** (Green), **Medium** (Yellow), **Low** (Red), **Manual** (Gray).
    - Source DB table name (if applicable).
    - Clear English logic of how the SQL query runs under the hood.
  - **Actions**:
    - `Cancel`: Closes modal.
    - `Confirm Selection`: Maps the field, sets status to `✓ Done`, and updates progress bar.

---

## 2. Proposed UI/UX Improvements

The following features can be introduced to enhance visual appeal, usability, and speed of workflow:

### 2.1. Local Navigation & Tabbed Tables
- **Current Issue**: Users must scroll through 8 large tables vertically to view all fields.
- **Proposed Solution**: 
  - Replace the long vertical list with vertical tabs or a collapsible accordion-style view for the 8 tables.
  - Include a sticky floating Table of Contents side-nav on the right for quick jumping.

### 2.2. Batch Auto-Mapping & Recommendations
- **Proposed Solution**: 
  - Add a **"Batch Auto-Map"** button near the progress bar.
  - Clicking this automatically applies the system's recommended (usually High confidence) mapping to all unmapped fields in one click, which the user can then review and override if needed.
  - Label the recommended options inside the Suggestions Modal clearly with a "Recommended" badge or star icon.

### 2.3. Data Gap Visualization & Warnings
- **Current Issue**: Many fields have data gaps in the ERP database (e.g., student migration tracking or entrepreneurship data is not recorded). The user only discovers this inside the suggestions list.
- **Proposed Solution**:
  - Add a yellow warning icon next to fields with known gaps (e.g., N1, Table 4B).
  - Show a dedicated banner in the modal: `⚠️ Missing ERP Schema: This field requires an extra 'student_migration' table. Fallback: Manual Entry.`
  - Add an action button inside the modal to "Request Admin to add database model".

### 2.4. Interactive Formula Previews
- **Proposed Solution**:
  - Formulas like `API = X * (Y / Z)` or `P = ((X+Y+Z)/FS)*100` are shown in headers. 
  - Show an interactive card that calculates values dynamically based on simulated data so the user can verify if the formula results look correct.

### 2.5. Inline Manual Value Editors
- **Proposed Solution**:
  - When a user chooses "Enter Manually", instead of just marking it as "Done", show an inline text-field or cell editor in the table so they can type the numeric value directly into the table.

### 2.6. Autofill Zone Live Preview
- **Proposed Solution**:
  - Replace the placeholder in "Autofill Zone" with a mock preview of the final NBA SAR report tables.
  - Enable downloading the final report as an Excel spreadsheet or PDF once the progress bar hits 100%.

---

## 3. How to Run This Project Locally

Follow these steps to run the application on your local development machine:

### 3.1. Prerequisites
Ensure you have **Node.js** (v14+ recommended) and **npm** installed.

### 3.2. Step-by-Step Instructions

1. **Navigate to the Project Directory**:
   ```powershell
   cd d:\vidyanvesha-ui-prototype
   ```

2. **Install Dependencies**:
   Install all React package dependencies listed in `package.json`:
   ```powershell
   npm install
   ```

3. **Start the Development Server**:
   Run the dev server:
   ```powershell
   npm run start
   ```
   *Or:*
   ```powershell
   npm run dev
   ```

4. **Access the App**:
   The app will automatically open in your default browser at `http://localhost:3000`. If it does not open automatically, copy and paste the URL into your browser.

---

## 4. Git & Workflow Commands (Pull, Branch, and Push)

Below are the exact terminal instructions to pull the latest changes, create the custom branch, and push your updates.

### 4.1. Pull Latest Changes
Ensure your working directory is clean and updated with the latest code from the main repository:
```powershell
# Stash any unsaved local modifications (if any)
git stash

# Pull the latest changes from the origin remote (main branch)
git pull origin main

# Re-apply stashed changes if needed
git stash pop
```

### 4.2. Create a New Branch `tejas`
Create a new branch and switch to it:
```powershell
git checkout -b tejas
```
*Or using switch:*
```powershell
git switch -c tejas
```

### 4.3. Stage and Commit the Updates
Add all modified and newly created markdown files to git:
```powershell
# Add the ui_flow.md file and other modified files
git add ui_flow.md

# Commit the changes with a descriptive message
git commit -m "docs: add ui_flow.md containing ui flow description, ux improvements, and run instructions"
```

### 4.4. Push the Branch to Remote Repository
Push the new `tejas` branch to GitHub/GitLab:
```powershell
git push -u origin tejas
```
