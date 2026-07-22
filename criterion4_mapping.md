# Criterion 4 — Students' Performance: Field-by-Field Mapping
**NBA GAPC V4.0 (Tier-I) | Vidyanvesha ERP**

> **Purpose**: For each field in Criterion 4, this document states every possible way to derive the data from the ERP, the logic behind each option, and clearly flags where no ERP mapping exists and data must be entered manually or a new DB model is required.

> **How suggestions work**: When the user clicks "Suggestions" on any row, the system shows all listed options. The user picks one. The system then runs that derivation logic to populate the field.

---

## Background Tables (Required for all sub-sections)

---

### Table 4A — Admission Details (Excluding Multiple Entry/Exit)
*Spans 7 years: CAY to CAYm6. All values are per program per academic year.*

---

#### Field: N — Sanctioned Intake

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Direct from Programs | `programs_management.programs` | Read `programs.sanctioned_intake` for the relevant program and year |
| 2 | Manual Entry | — | User enters value directly; system stores in `admission_statistics.sanctioned_intake_n` |

**Recommended**: Option 1 if `sanctioned_intake` field exists and is populated. Otherwise Option 2.

**Gap**: Field `sanctioned_intake` needs to be added to the `programs` model (ALTER TABLE). Currently missing.

---

#### Field: N1 — Students Admitted in 1st Year (Migration Adjusted)

*Definition: (Students admitted in 1st year) − (students who migrated OUT to other programs/institutions) + (students who migrated IN from other programs/institutions)*

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Count from Admission Table | `classes_management.class_student` | Filter by: program + academic year + year_of_study = 1st year. Count distinct students. Does NOT account for migration. |
| 2 | Count from Student Profiles | `students_management.student_profiles` | Filter by: `base_department` + `admission_year`. Count students with admission type = regular. Does NOT account for migration. |
| 3 | Admission Table + Migration Adjustment | `class_student` + new `student_migration` model | Option 1 count − outgoing migrations + incoming migrations for that batch and year. **Requires new migration tracking model.** |

**Recommended**: Option 3 for accuracy. Options 1 and 2 give raw count without migration adjustment.

**Gap**: Migration tracking does not exist in the current ERP. A new model `student_migration` is required with fields: `student`, `from_program`, `to_program`, `migration_type` (IN/OUT), `academic_year`. Until this is built, Option 1 or 2 gives an approximate value and the user must adjust manually.

---

#### Field: N2 — Lateral Entry Students (2nd Year, incl. Leftover Seats)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Filter by Admission Type | `classes_management.class_student` | Filter: program + academic year + year_of_study = 2nd year + admission_type = lateral_entry OR leftover. Count distinct students. |
| 2 | Filter from Student Profiles | `students_management.student_profiles` | Filter: `admission_category` = lateral entry. Count for the relevant batch year. |
| 3 | Manual Entry | — | User enters value directly |

**Recommended**: Option 1, provided `admission_type` field exists and is correctly populated with lateral entry flag.

**Gap**: Need to verify that `class_student` or `student_profiles` has a reliable `admission_type` or `admission_category` field that distinguishes lateral entry. If not, Option 3 is the fallback.

---

#### Field: N3 — Separate Division Students

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Filter by Division Type | `classes_management.class_student` | Filter: program + academic year + division_type = separate. Count distinct students. |
| 2 | Manual Entry | — | User enters value (commonly 0 for most programs) |

**Recommended**: Option 2 for most institutions (this is 0 in most cases). Option 1 if the ERP tracks divisions explicitly.

**Gap**: Division type tracking may not be implemented. Needs verification.

---

#### Field: N4 — Supernumerary Quota Students (1st Year)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Filter by Quota Type | `classes_management.class_student` | Filter: program + academic year + year_of_study = 1st year + admission_quota = supernumerary/EWS/NRI/etc. Count distinct students. |
| 2 | Filter from Student Profiles | `students_management.student_profiles` | Filter: `admission_category` = supernumerary. Count for relevant batch. |
| 3 | Manual Entry | — | User enters value directly |

**Recommended**: Option 1 if quota type is tracked per student in `class_student`. Otherwise Option 3.

**Gap**: Supernumerary quota flag needs to be explicitly stored per student. If `admission_quota` field does not exist in `class_student` or `student_profiles`, this cannot be derived and must be manually entered.

---

#### Field: Total Admitted (N1 + N2 + N3 + N4)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived from above fields | System adds N1 + N2 + N3 + N4 once all four are confirmed by user. No separate ERP query needed. |

**No user action needed once N1–N4 are set.**

---

### Table 4B — Admission Details (Multiple Entry/Exit — NEP 2020)

*Fields: N52, N53, N54 (multiple entries in 2nd/3rd/4th year) and N61, N62, N63 (exits after 1st/2nd/3rd year)*

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| — | **No ERP mapping possible** | — | — |

**Gap — New Model Required**: This entire table corresponds to NEP 2020's multiple entry/exit policy. No current ERP table tracks this. A new model `multiple_entry_exit_statistics` must be created with fields: `program`, `academic_year`, `entry_year` (2/3/4), `entry_count`, `exit_after_year` (1/2/3), `exit_count`.

**Action for mentor**: All fields in Table 4B must be manually entered until this model is built. For institutions not yet implementing NEP multiple entry/exit, all values will be 0(NA).

---

### Table 4C — Students Graduated in Stipulated Period (4 Years)

*Per batch entry year: total admitted vs. graduated within 4 years (with backlogs + without backlogs)*

#### Field: Total Students per Batch (N1 + N2 + N3 + N4 + N5 − N6)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived from Tables 4A and 4B | System computes: 4A total + N5 (multiple entries) − N6 (multiple exits) per batch |

---

#### Field: Students Graduated in Stipulated Period

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Exam Results Table | `vidyanvesha_exam.exam_session_student` | Filter: batch entry year + program + `program_semester_result` = passed for all 8 semesters. Check that completion date is within 4 years of entry. Count distinct students. |
| 2 | Manual Entry | — | User enters count per batch directly |

**Recommended**: Option 1 if `exam_session_student` has reliable result data going back 7 years.

**Gap**: The "with backlogs vs. without backlogs" breakdown is required by NBA. The current exam table likely records final result status but may not explicitly flag whether a student had backlogs during the journey. A boolean field `graduated_with_backlog` needs to be added or derived from checking if any semester result was previously FAIL before the final PASS.

---

## 4.1 — Enrolment Ratio, 1st Year (20 marks)

*Formula: ER = (N1 + N4) / N × 100; Average ER = mean of CAY, CAYm1, CAYm2*

#### Fields: N, N1, N4 (per year)
Already derived above from Table 4A. No new suggestion needed — pulled automatically once 4A is confirmed.

#### Field: ER Calculation

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived from N, N1, N4 | `ER = (N1 + N4) / N × 100` per year. `Average ER = (ER_CAY + ER_CAYm1 + ER_CAYm2) / 3`. System computes, no user input needed. |

**No manual entry required. Fully derived once 4A fields are set.**

---

## 4.2 — Success Rate in Stipulated Period (15 marks)

*Formula: SR = (B / A) × 100; Average SR = mean of LYG, LYGm1, LYGm2*
*Note: If A < N + N2, then A = N + N2 (minimum denominator rule)*

#### Field: A — Total Admitted per Batch (Adjusted)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated from 4A + 4B | Derived fields | A = N1 + N2 + N3 + N4 + N5 − N6 per batch. Then apply NBA rule: if A < N + N2, use N + N2 instead. |

#### Field: B — Students Graduated in Stipulated Period

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Exam Results | `vidyanvesha_exam.exam_session_student` | Same as Table 4C graduation count per batch |
| 2 | From Table 4C (already confirmed) | Derived | Reuse the 4C value confirmed by the user |

#### Field: SR Calculation

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived | `SR = (B / A) × 100` per batch. `Average SR = mean(SR_LYG, SR_LYGm1, SR_LYGm2)`. `SR Points = 1.5 × Average SR / 10`. |

---

## 4.3 — Academic Performance, 1st Year (10 marks)

*Formula: API = X × (Y / Z)*
*X = mean GPA on 10-pt scale OR mean % / 10; Y = successful students; Z = students appeared*
*Years: CAYm1, CAYm2, CAYm3*

#### Field: X — Mean GPA or Mean Percentage of Successful 1st Year Students

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Mean GPA (10-point scale) | `vidyanvesha_exam.exam_session_student` | Filter: program + year_of_study = 1st year + academic year. Average `program_semester_grade_point` across all successful students. |
| 2 | Mean Percentage / 10 | `vidyanvesha_exam.exam_session_student` | Filter: same as above. Average `program_semester_sgpi` (or marks percentage field) and divide by 10. |
| 3 | Manual Entry | — | User enters mean GPA or mean % directly |

**Recommended**: Option 1 if GPA is available; Option 2 if the university uses percentage system. User must select which scale applies to their university.

#### Field: Y — Total Successful Students (Proceeded to 2nd Year)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Exam Results | `vidyanvesha_exam.exam_session_student` | Filter: program + 1st year + academic year + result = pass/promoted. Count distinct students. |
| 2 | Manual Entry | — | User enters count directly |

#### Field: Z — Total Students Appeared in Exam

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Exam Session | `vidyanvesha_exam.exam_session_student` | Filter: program + 1st year + academic year. Count all students who appeared (regardless of result). |
| 2 | Manual Entry | — | User enters count directly |

#### Field: API Calculation

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived | `API = X × (Y / Z)` per year. `Average API = (AP1 + AP2 + AP3) / 3`. |

---

## 4.4 — Academic Performance, 2nd Year (10 marks)

*Same formula as 4.3. All suggestion options are identical — filter by year_of_study = 2nd year.*

**Successful students** = those who proceeded to 3rd year.

> See 4.3 for full option table. Apply same logic with 2nd year filter.

---

## 4.5 — Academic Performance, 3rd Year (10 marks)

*Same formula as 4.3. All suggestion options are identical — filter by year_of_study = 3rd year.*

**Successful students** = those who proceeded to 4th year.

> See 4.3 for full option table. Apply same logic with 3rd year filter.

---

## 4.6 — Placement, Higher Studies and Entrepreneurship (30 marks)

*Formula: P = ((X + Y + Z) / FS) × 100; Average P = mean of LYG, LYGm1, LYGm2*
*Note: If FS < N + N2, then FS = N + N2*

#### Field: FS — Total Final Year Students

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Class/Enrollment Table | `classes_management.class_student` | Filter: program + year_of_study = 4th year + academic year. Count distinct students. |
| 2 | Manual Entry | — | User enters count directly |

#### Field: X — Students Placed (Employment)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Placement Table | `placement_statistics` (if exists) | Filter: program + graduation year + placement_status = placed. Count students. |
| 2 | Manual Entry | — | User enters count directly |

**Gap**: A reliable placement tracking table may not exist or may be incomplete. If `placement_statistics` model does not exist, Option 2 is the only path. A new model is required.

#### Field: Y — Students Admitted to Higher Studies

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Placement/Alumni Table | `placement_statistics` or alumni records | Filter: graduation year + status = higher_studies. Count students. |
| 2 | Manual Entry | — | User enters count directly |

**Gap**: Higher studies tracking is typically not in the ERP. Most institutions collect this via surveys. Manual entry is the realistic option until a model is built.

#### Field: Z — Students Taking Up Entrepreneurship

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | **No ERP mapping possible** | — | — |
| 2 | Manual Entry | — | User enters count directly |

**Gap — New Field Required**: Entrepreneurship tracking does not exist in the current ERP. This data is usually self-reported by students. Must be manually entered. A new field or model is needed if automation is desired in future.

#### Field: Placement Index P (Calculation)

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | Auto-Calculated | Derived | `P = ((X + Y + Z) / FS) × 100` per year. `Average P = mean(P_LYG, P_LYGm1, P_LYGm2)`. `Points = 0.3 × Average P`. |

---

## 4.7 — Professional Activities (25 marks)

---

### 4.7.1 — Professional Societies, Chapters, Clubs & Events Organized (5 marks)

#### Table 4.7.1.1 — List of Active Societies/Clubs

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Committees Table | `committees_management.committees` | Filter: `committee_type` = professional society / club / chapter. Filter by department and academic year via `committee_map_academic_year`. |
| 2 | Manual Entry | — | User enters society names directly |

#### Table 4.7.1.2 — Events Organized by Societies

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Events Table | `events_management.events` | Filter: `event_type` = professional + organized_by = department/society + academic year (CAYm1, CAYm2, CAYm3). Pull event name, level (national/international), date. |
| 2 | From Events + Committees Join | `events_management.events` + `committees_management.committees` | Filter events where organizing body matches a committee of type professional society. |
| 3 | Manual Entry | — | User enters event list directly |

**Recommended**: Option 2 for most accurate results.

---

### 4.7.2 — Student Participation in External Professional Events (10 marks)

#### Table 4.7.2.1 — Students Participated in External Events

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Event Attendees Table | `events_management.event_attendees` + `events_management.events` | Filter: `attendee_type` = student + event is external (not organized by this institution) + academic year. Pull student name, event name, level, date, award (`winner_description`). |
| 2 | Manual Entry | — | User enters participation records directly |

**Gap**: The current events table may only track events organized BY the institution, not events where students participated EXTERNALLY. Need to verify whether `events` has an `is_external` flag. If not, this option may not work and manual entry is required.

---

### 4.7.3 — Department Journals, Magazines, Newsletters (5 marks)

#### Table 4.7.3.1 — Publications by Department

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | **No ERP mapping possible** | — | — |
| 2 | Manual Entry | — | User enters journal/magazine name, editor, students involved, issues, format |

**Gap — New Model Required**: No current table tracks department-level publications (journals, magazines, newsletters). A new model `department_publications` is required. Until then, manual entry only.

---

### 4.7.4 — Student Research Publications (5 marks)

#### Table 4.7.4.1 — Student Publications in Journals/Conferences

| # | Option Label | Source Table | Logic |
|---|---|---|---|
| 1 | From Student Journal Papers | `students_management.student_journal_paper` | Pull: student name, journal name, volume/issue. Filter by academic year. |
| 2 | From Student Conference Papers | `students_management.student_conference_paper` | Pull: student name, conference name. Filter by academic year. |
| 3 | Combined (Journal + Conference) | Both tables above | Merge results from Option 1 and Option 2 into a single list. |
| 4 | Manual Entry | — | User enters publication details directly |

**Recommended**: Option 3 for completeness.

**Gap**: Fields for `publisher_name`, `volume_no`, `issue_no`, and `award_name` may be missing from `student_journal_paper` and `student_conference_paper`. These fields need to be added if full Table 4.7.4.1 is to be auto-populated.

---

## Summary: What Exists vs. What's Missing

| Table / Field | ERP Status | Action Needed |
|---|---|---|
| N (Sanctioned Intake) | Partial | Add `sanctioned_intake` field to `programs` model |
| N1 (1st year admitted) | Partial | Raw count exists; migration adjustment needs new `student_migration` model |
| N2 (Lateral entry) | Partial | Needs `admission_type` flag verified in `class_student` |
| N3 (Separate division) | Likely missing | Manual entry fallback |
| N4 (Supernumerary quota) | Partial | Needs `admission_quota` flag in `class_student` or `student_profiles` |
| Table 4B (Multiple entry/exit) | Not present | Entirely new model required — NEP 2020 |
| Table 4C (Graduation in stipulated period) | Partial | Exam results exist; backlog flag needs to be derived or added |
| 4.1 ER Calculation | Auto-calculated | No new model needed once N, N1, N4 are set |
| 4.2 SR Calculation | Auto-calculated | Depends on 4A + 4C being populated |
| 4.3–4.5 API (GPA / %) | Exists in exam table | `exam_session_student` has GPA/SGPI; verify field names |
| 4.6 FS (Final year students) | Exists | `class_student` filtered by 4th year |
| 4.6 X (Placed students) | Partial / Missing | `placement_statistics` model may be incomplete or absent |
| 4.6 Y (Higher studies) | Missing | Manual entry; new model needed |
| 4.6 Z (Entrepreneurship) | Not present | Manual entry only; new model needed |
| 4.7.1 Societies & Events | Partial | `committees` and `events` tables exist; type filtering needed |
| 4.7.2 External event participation | Partial / Uncertain | Depends on whether `events` tracks external events |
| 4.7.3 Dept. journals/newsletters | Not present | New model `department_publications` required |
| 4.7.4 Student publications | Partial | Tables exist but missing publisher, volume, issue, award fields |

---

## Note on AI Automation

All of the above suggestion logic can be driven by AI rather than hardcoded:

- Feed the SAR PDF to an LLM → it extracts field definitions automatically
- Feed the ERP `models.py` → LLM identifies candidate tables and columns
- LLM generates ranked suggestion options with confidence scores
- If NBA changes the SAR format in 2–3 years, only the PDF needs to be re-fed — no rebuilding required

The human reviewer only confirms or overrides the AI's top suggestion per field. This is the recommended architecture to avoid the rebuild problem.
