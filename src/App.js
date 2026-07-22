import { useState } from "react";

// ─── Suggestion options per field (simulated — in production this comes from LLM) ───
const FIELD_SUGGESTIONS = {
  "N — Sanctioned Intake": [
    {
      id: "opt1",
      label: "Pull from Program Records",
      source: "Program Master Data",
      logic: "The system will look up the AICTE-approved seat count that is already saved against this program in the ERP. No calculation needed — it's a direct read.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type in the sanctioned intake number yourself. Use this if the ERP does not have it stored yet.",
      confidence: "Manual",
    },
  ],
  "N1 — 1st Year Admitted (Migration Adjusted)": [
    {
      id: "opt1",
      label: "Count from Admission Records",
      source: "Student Admission Data",
      logic: "The system counts all students who were admitted to the first year of this program in the selected academic year. This is a raw count and does not account for students who transferred in or out.",
      confidence: "Medium",
    },
    {
      id: "opt2",
      label: "Count from Student Profiles",
      source: "Student Profile Data",
      logic: "The system counts students whose profile is linked to this program and whose admission year matches. Similar to option 1 but uses a different data source — useful as a cross-check.",
      confidence: "Medium",
    },
    {
      id: "opt3",
      label: "Adjusted for Student Transfers (Recommended)",
      source: "Admission Data + Transfer Records",
      logic: "Starts with the raw first-year count, then subtracts students who transferred out to other programs and adds students who transferred in from other programs. This gives the most accurate NBA-compliant value.",
      confidence: "High",
    },
    {
      id: "opt4",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type in the number directly. Use this if transfer records are not available in the ERP.",
      confidence: "Manual",
    },
  ],
  "N2 — Lateral Entry (2nd Year)": [
    {
      id: "opt1",
      label: "Count Lateral Entry Students from Admission Records",
      source: "Student Admission Data",
      logic: "The system counts students who joined directly into the second year of this program through the lateral entry scheme or through leftover seats from the previous year.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Count from Student Profiles",
      source: "Student Profile Data",
      logic: "The system looks at student profiles and counts those marked as lateral entry admissions for the relevant batch year.",
      confidence: "Medium",
    },
    {
      id: "opt3",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the lateral entry count directly.",
      confidence: "Manual",
    },
  ],
  "N3 — Separate Division": [
    {
      id: "opt1",
      label: "Count from Division Records",
      source: "Student Admission Data",
      logic: "The system counts students who were admitted under a separately sanctioned division for this program. This is usually 0 for most programs.",
      confidence: "Low",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the count directly. For most programs this will be 0.",
      confidence: "Manual",
    },
  ],
  "N4 — Supernumerary Quota": [
    {
      id: "opt1",
      label: "Count Supernumerary Students from Admission Records",
      source: "Student Admission Data",
      logic: "The system counts first-year students who were admitted under special quota categories such as EWS, NRI, or other supernumerary seats. These students are counted separately from the main sanctioned intake.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the supernumerary count directly.",
      confidence: "Manual",
    },
  ],
  "Graduated Without Backlog": [
    {
      id: "opt1",
      label: "Count from Exam Records",
      source: "Exam & Results Data",
      logic: "The system checks exam results for this batch and counts students who cleared all semesters in their very first attempt, completing the program within 4 years with a clean record.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the count directly.",
      confidence: "Manual",
    },
  ],
  "Graduated With Backlog": [
    {
      id: "opt1",
      label: "Count from Exam Records",
      source: "Exam & Results Data",
      logic: "The system checks exam results for this batch and counts students who completed the program within 4 years but had failed in at least one subject at some point during their journey before eventually clearing it.",
      confidence: "Medium",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the count directly.",
      confidence: "Manual",
    },
  ],
  "X — Mean GPA of Successful Students": [
    {
      id: "opt1",
      label: "Average GPA on 10-point Scale",
      source: "Exam & Results Data",
      logic: "The system calculates the average grade point (out of 10) of all students who passed and moved to the next year. Use this if your university follows a GPA grading system.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Average Percentage divided by 10",
      source: "Exam & Results Data",
      logic: "The system calculates the average marks percentage of all students who passed, then divides by 10 to convert it to a 10-point scale. Use this if your university follows a percentage system.",
      confidence: "High",
    },
    {
      id: "opt3",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the average GPA or percentage value directly.",
      confidence: "Manual",
    },
  ],
  "Y — Successful Students Count": [
    {
      id: "opt1",
      label: "Count from Exam Results",
      source: "Exam & Results Data",
      logic: "The system counts all students who passed their year-end exams and were promoted to the next year, for the selected program and academic year.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the count directly.",
      confidence: "Manual",
    },
  ],
  "Z — Students Appeared in Exam": [
    {
      id: "opt1",
      label: "Count from Exam Records",
      source: "Exam & Results Data",
      logic: "The system counts all students who sat for the exam in the selected year, regardless of whether they passed or failed.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the count directly.",
      confidence: "Manual",
    },
  ],
  "FS — Final Year Students": [
    {
      id: "opt1",
      label: "Count from Enrollment Records",
      source: "Student Admission Data",
      logic: "The system counts all students currently enrolled in the final year (4th year) of this program for the selected graduation batch.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the total final year student count directly.",
      confidence: "Manual",
    },
  ],
  "X — Placed Students": [
    {
      id: "opt1",
      label: "Count from Placement Records",
      source: "Placement Data",
      logic: "The system counts students from this batch who received a job offer and joined a company after graduation.",
      confidence: "Medium",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the placed students count directly.",
      confidence: "Manual",
    },
  ],
  "Y — Higher Studies": [
    {
      id: "opt1",
      label: "Count from Placement Records",
      source: "Placement Data",
      logic: "The system counts students from this batch who enrolled in a postgraduate or higher education program after graduation.",
      confidence: "Medium",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type the higher studies count directly.",
      confidence: "Manual",
    },
  ],
  "Z — Entrepreneurship": [
    {
      id: "opt1",
      label: "Enter Manually",
      source: "Manual",
      logic: "This data is not tracked anywhere in the ERP currently. You need to enter the number of students who started their own business or venture after graduation. This is usually collected through alumni surveys.",
      confidence: "Manual",
    },
  ],
  "Journal/Magazine Name": [
    {
      id: "opt1",
      label: "Enter Manually",
      source: "Manual",
      logic: "The ERP does not currently store records of department-level journals or newsletters. You will need to enter the journal name, editor, number of issues, and students involved directly.",
      confidence: "Manual",
    },
  ],
  "Student Publication (Journal)": [
    {
      id: "opt1",
      label: "Pull from Student Publication Records",
      source: "Student Research Data",
      logic: "The system will automatically fetch all journal papers published by students of this program in the selected academic year, including the paper title, journal name, publisher, volume, issue number, and any awards received.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You enter each student publication record one by one.",
      confidence: "Manual",
    },
  ],
  "Student Publication (Conference)": [
    {
      id: "opt1",
      label: "Pull from Student Conference Records",
      source: "Student Research Data",
      logic: "The system will automatically fetch all conference papers presented by students of this program in the selected academic year, including the paper title, conference name, publisher, and any awards received.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You enter each conference publication record one by one.",
      confidence: "Manual",
    },
  ],
  "Society / Club Name": [
    {
      id: "opt1",
      label: "Pull from Committee Records",
      source: "Committee & Society Data",
      logic: "The system will fetch all active professional societies, student chapters, and clubs that are registered under this department in the ERP.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You type in the society or club name directly.",
      confidence: "Manual",
    },
  ],
  "Events Organized": [
    {
      id: "opt1",
      label: "Pull from Events Records",
      source: "Events Data",
      logic: "The system will fetch all technical and professional events organized by this department in the selected academic year, including event name, level (national/international), and date.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You enter each event record one by one.",
      confidence: "Manual",
    },
  ],
  "Student Name & Event Details": [
    {
      id: "opt1",
      label: "Pull from Event Participation Records",
      source: "Events & Attendance Data",
      logic: "The system will fetch all students from this program who participated in external events (outside the college) in the selected academic year, along with event name, level, date, and any awards won.",
      confidence: "High",
    },
    {
      id: "opt2",
      label: "Enter Manually",
      source: "Manual",
      logic: "You enter each student participation record one by one.",
      confidence: "Manual",
    },
  ],
};

// ─── Criterion 4 table definitions ───────────────────────────────────────────
const CRITERION4_TABLES = [
  {
    id: "table4a",
    title: "Table 4A — Admission Details",
    subtitle: "CAY to CAYm6 (7 years)",
    rows: [
      "N — Sanctioned Intake",
      "N1 — 1st Year Admitted (Migration Adjusted)",
      "N2 — Lateral Entry (2nd Year)",
      "N3 — Separate Division",
      "N4 — Supernumerary Quota",
    ],
  },
  {
    id: "table4c",
    title: "Table 4C — Graduation in Stipulated Period",
    subtitle: "LYG, LYGm1, LYGm2",
    rows: ["Graduated Without Backlog", "Graduated With Backlog"],
  },
  {
    id: "table43",
    title: "4.3 / 4.4 / 4.5 — Academic Performance (Year 1, 2, 3)",
    subtitle: "API = X × (Y/Z) | CAYm1, CAYm2, CAYm3",
    rows: [
      "X — Mean GPA of Successful Students",
      "Y — Successful Students Count",
      "Z — Students Appeared in Exam",
    ],
  },
  {
    id: "table46",
    title: "4.6 — Placement, Higher Studies & Entrepreneurship",
    subtitle: "P = ((X+Y+Z)/FS)×100 | LYG, LYGm1, LYGm2",
    rows: [
      "FS — Final Year Students",
      "X — Placed Students",
      "Y — Higher Studies",
      "Z — Entrepreneurship",
    ],
  },
  {
    id: "table471",
    title: "4.7.1 — Professional Societies & Events",
    subtitle: "CAYm1, CAYm2, CAYm3",
    rows: ["Society / Club Name", "Events Organized"],
  },
  {
    id: "table472",
    title: "4.7.2 — Student Participation in External Events",
    subtitle: "CAYm1, CAYm2, CAYm3",
    rows: ["Student Name & Event Details"],
  },
  {
    id: "table473",
    title: "4.7.3 — Department Publications",
    subtitle: "CAYm1, CAYm2, CAYm3",
    rows: ["Journal/Magazine Name"],
  },
  {
    id: "table474",
    title: "4.7.4 — Student Research Publications",
    subtitle: "CAYm1, CAYm2, CAYm3",
    rows: ["Student Publication (Journal)", "Student Publication (Conference)"],
  },
];

const CRITERIA = [
  { id: 1, name: "Outcome-Based Curriculum", marks: 120 },
  { id: 2, name: "Outcome-Based Teaching Learning", marks: 120 },
  { id: 3, name: "Outcome-Based Assessment", marks: 120 },
  { id: 4, name: "Students' Performance", marks: 120 },
  { id: 5, name: "Faculty Information", marks: 100 },
  { id: 6, name: "Faculty Contributions", marks: 120 },
  { id: 7, name: "Facilities and Technical Support", marks: 100 },
  { id: 8, name: "Continuous Improvement", marks: 80 },
  { id: 9, name: "Student Support and Governance", marks: 120 },
  { id: 10, name: "Declaration", marks: 0 },
];

const CONFIDENCE_COLORS = {
  High: { bg: "#dcfce7", text: "#15803d", dot: "#22c55e" },
  Medium: { bg: "#fef9c3", text: "#a16207", dot: "#eab308" },
  Low: { bg: "#fee2e2", text: "#b91c1c", dot: "#ef4444" },
  Manual: { bg: "#f3f4f6", text: "#6b7280", dot: "#9ca3af" },
};

export default function SARPrototype() {
  const [activeSection, setActiveSection] = useState("mapping");
  const [selectedCriteria, setSelectedCriteria] = useState(null);
  const [suggestModal, setSuggestModal] = useState(null); // { field, tableId }
  const [selections, setSelections] = useState({}); // { "tableId:field": optionId }
  const [confirmed, setConfirmed] = useState({}); // { "tableId:field": true }

  const handleSuggest = (tableId, field) => {
    setSuggestModal({ tableId, field });
  };

  const handleSelect = (optionId) => {
    const key = `${suggestModal.tableId}:${suggestModal.field}`;
    setSelections((prev) => ({ ...prev, [key]: optionId }));
  };

  const handleConfirm = () => {
    const key = `${suggestModal.tableId}:${suggestModal.field}`;
    if (selections[key]) {
      setConfirmed((prev) => ({ ...prev, [key]: true }));
      setSuggestModal(null);
    }
  };

  const getFieldStatus = (tableId, field) => {
    const key = `${tableId}:${field}`;
    if (confirmed[key]) return "confirmed";
    if (selections[key]) return "selected";
    return "pending";
  };

  const getSelectedOption = (tableId, field) => {
    const key = `${tableId}:${field}`;
    const optId = selections[key];
    const suggestions = FIELD_SUGGESTIONS[field] || [];
    return suggestions.find((o) => o.id === optId);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Inter', sans-serif", background: "#f8fafc" }}>

      {/* ── SIDEBAR ── */}
      <div style={{
        width: 240, background: "#0f172a", color: "#e2e8f0",
        display: "flex", flexDirection: "column", flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #1e293b" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Vidyanvesha
          </div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>ERP Platform</div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 0", flex: 1 }}>
          {/* Other nav items placeholder */}
          {["Dashboard", "Students", "Exams", "Faculty"].map((item) => (
            <div key={item} style={{
              padding: "9px 20px", fontSize: 13, color: "#64748b",
              cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#334155" }} />
              {item}
            </div>
          ))}

          {/* NBA Section */}
          <div style={{ margin: "12px 0 4px", padding: "0 20px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              NBA Accreditation
            </div>
          </div>

          {/* NBA parent */}
          <div style={{
            padding: "9px 20px", fontSize: 13, color: "#cbd5e1",
            fontWeight: 600, display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: 4, background: "#3b82f6",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 800, color: "#fff", flexShrink: 0,
            }}>N</span>
            NBA — SAR
          </div>

          {/* Mapping */}
          <div
            onClick={() => { setActiveSection("mapping"); setSelectedCriteria(null); }}
            style={{
              padding: "8px 20px 8px 40px", fontSize: 13,
              color: activeSection === "mapping" ? "#fff" : "#94a3b8",
              background: activeSection === "mapping" ? "#1e40af" : "transparent",
              cursor: "pointer", borderLeft: activeSection === "mapping" ? "3px solid #3b82f6" : "3px solid transparent",
            }}
          >
            Mapping
          </div>

          {/* Autofill Zone */}
          <div
            onClick={() => setActiveSection("autofill")}
            style={{
              padding: "8px 20px 8px 40px", fontSize: 13,
              color: activeSection === "autofill" ? "#fff" : "#94a3b8",
              background: activeSection === "autofill" ? "#1e40af" : "transparent",
              cursor: "pointer", borderLeft: activeSection === "autofill" ? "3px solid #3b82f6" : "3px solid transparent",
            }}
          >
            Autofill Zone
          </div>
        </nav>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Top bar */}
        <div style={{
          padding: "14px 28px", background: "#fff", borderBottom: "1px solid #e2e8f0",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>NBA SAR</span>
          <span style={{ color: "#cbd5e1" }}>›</span>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>
            {activeSection === "mapping" ? "Mapping" : "Autofill Zone"}
          </span>
          {selectedCriteria && (
            <>
              <span style={{ color: "#cbd5e1" }}>›</span>
              <span style={{ fontSize: 13, color: "#1e40af", fontWeight: 600 }}>
                Criterion {selectedCriteria}
              </span>
            </>
          )}
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: 28 }}>

          {/* ── MAPPING SECTION ── */}
          {activeSection === "mapping" && !selectedCriteria && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                  SAR Field Mapping
                </h1>
                <p style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
                  Select a criterion to view and configure field mappings from the ERP.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                {CRITERIA.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => c.id === 4 && setSelectedCriteria(c.id)}
                    style={{
                      background: "#fff", border: "1px solid #e2e8f0",
                      borderRadius: 10, padding: "18px 20px",
                      cursor: c.id === 4 ? "pointer" : "not-allowed",
                      opacity: c.id === 4 ? 1 : 0.45,
                      transition: "all 0.15s",
                      boxShadow: c.id === 4 ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
                    }}
                    onMouseEnter={(e) => {
                      if (c.id === 4) {
                        e.currentTarget.style.borderColor = "#3b82f6";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(59,130,246,0.12)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#e2e8f0";
                      e.currentTarget.style.boxShadow = c.id === 4 ? "0 1px 3px rgba(0,0,0,0.06)" : "none";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: c.id === 4 ? "#eff6ff" : "#f8fafc",
                        border: `1px solid ${c.id === 4 ? "#bfdbfe" : "#e2e8f0"}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 13, fontWeight: 700,
                        color: c.id === 4 ? "#1d4ed8" : "#94a3b8",
                        flexShrink: 0,
                      }}>
                        {c.id}
                      </div>
                      {c.marks > 0 && (
                        <span style={{
                          fontSize: 11, fontWeight: 600, color: "#64748b",
                          background: "#f1f5f9", padding: "2px 8px", borderRadius: 20,
                        }}>
                          {c.marks} marks
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: 12, fontSize: 13, fontWeight: 600, color: "#0f172a", lineHeight: 1.4 }}>
                      {c.name}
                    </div>
                    {c.id === 4 && (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#3b82f6", fontWeight: 500 }}>
                        Click to configure →
                      </div>
                    )}
                    {c.id !== 4 && (
                      <div style={{ marginTop: 8, fontSize: 11, color: "#94a3b8" }}>
                        Coming soon
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── CRITERION 4 TABLES ── */}
          {activeSection === "mapping" && selectedCriteria === 4 && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button
                  onClick={() => setSelectedCriteria(null)}
                  style={{
                    background: "none", border: "1px solid #e2e8f0", borderRadius: 6,
                    padding: "6px 12px", fontSize: 12, color: "#64748b", cursor: "pointer",
                  }}
                >
                  ← Back
                </button>
                <div>
                  <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                    Criterion 4 — Students' Performance
                  </h1>
                  <p style={{ fontSize: 12, color: "#64748b", marginTop: 4, margin: 0 }}>
                    120 marks · Configure ERP field mappings for each row
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              {(() => {
                const totalFields = CRITERION4_TABLES.reduce((acc, t) => acc + t.rows.length, 0);
                const confirmedFields = Object.keys(confirmed).length;
                const pct = Math.round((confirmedFields / totalFields) * 100);
                return (
                  <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>Mapping Progress</span>
                        <span style={{ fontSize: 12, color: "#64748b" }}>{confirmedFields}/{totalFields} fields confirmed</span>
                      </div>
                      <div style={{ height: 6, background: "#f1f5f9", borderRadius: 99 }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "#3b82f6", borderRadius: 99, transition: "width 0.3s" }} />
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#1d4ed8" }}>{pct}%</div>
                  </div>
                );
              })()}

              {/* Tables */}
              {CRITERION4_TABLES.map((table) => (
                <div key={table.id} style={{
                  background: "#fff", border: "1px solid #e2e8f0",
                  borderRadius: 10, marginBottom: 16, overflow: "hidden",
                }}>
                  {/* Table header */}
                  <div style={{
                    padding: "14px 20px", background: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                  }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{table.title}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{table.subtitle}</div>
                  </div>

                  {/* Column headers */}
                  <div style={{
                    display: "grid", gridTemplateColumns: "1fr 180px 160px 100px",
                    padding: "8px 20px", borderBottom: "1px solid #f1f5f9",
                    background: "#fafafa",
                  }}>
                    {["Field", "Selected Source", "Logic Preview", "Status"].map((h) => (
                      <div key={h} style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        {h}
                      </div>
                    ))}
                  </div>

                  {/* Rows */}
                  {table.rows.map((field, idx) => {
                    const status = getFieldStatus(table.id, field);
                    const selected = getSelectedOption(table.id, field);
                    const hasSuggestions = !!FIELD_SUGGESTIONS[field];

                    return (
                      <div
                        key={field}
                        style={{
                          display: "grid", gridTemplateColumns: "1fr 180px 160px 100px",
                          padding: "12px 20px", alignItems: "center",
                          borderBottom: idx < table.rows.length - 1 ? "1px solid #f8fafc" : "none",
                          background: status === "confirmed" ? "#f0fdf4" : "#fff",
                          transition: "background 0.2s",
                        }}
                      >
                        {/* Field name */}
                        <div style={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>{field}</div>

                        {/* Selected source */}
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {selected ? (
                            <span style={{ color: "#1d4ed8", fontWeight: 500 }}>{selected.label}</span>
                          ) : (
                            <span style={{ color: "#cbd5e1" }}>Not selected</span>
                          )}
                        </div>

                        {/* Logic preview */}
                        <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.4 }}>
                          {selected ? (
                            <span style={{ color: "#475569" }}>
                              {selected.source !== "Manual" && selected.source !== "—"
                                ? selected.source
                                : "Manual input"}
                            </span>
                          ) : "—"}
                        </div>

                        {/* Status + button */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {status === "confirmed" ? (
                            <span style={{
                              fontSize: 11, fontWeight: 600, color: "#15803d",
                              background: "#dcfce7", padding: "3px 10px", borderRadius: 20,
                              display: "flex", alignItems: "center", gap: 4,
                            }}>
                              ✓ Done
                            </span>
                          ) : (
                            <button
                              onClick={() => hasSuggestions && handleSuggest(table.id, field)}
                              style={{
                                background: hasSuggestions ? "#eff6ff" : "#f8fafc",
                                color: hasSuggestions ? "#1d4ed8" : "#94a3b8",
                                border: `1px solid ${hasSuggestions ? "#bfdbfe" : "#e2e8f0"}`,
                                borderRadius: 6, padding: "5px 12px",
                                fontSize: 12, fontWeight: 600,
                                cursor: hasSuggestions ? "pointer" : "not-allowed",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Suggest
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* ── AUTOFILL ZONE ── */}
          {activeSection === "autofill" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 40 }}>🚧</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>Autofill Zone</div>
              <div style={{ fontSize: 13, color: "#94a3b8" }}>Coming after mapping is configured</div>
            </div>
          )}
        </div>
      </div>

      {/* ── SUGGEST MODAL ── */}
      {suggestModal && (() => {
        const suggestions = FIELD_SUGGESTIONS[suggestModal.field] || [];
        const key = `${suggestModal.tableId}:${suggestModal.field}`;
        const currentSelection = selections[key];

        return (
          <div style={{
            position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000, padding: 20,
          }}
            onClick={(e) => e.target === e.currentTarget && setSuggestModal(null)}
          >
            <div style={{
              background: "#fff", borderRadius: 14, width: "100%", maxWidth: 560,
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden",
            }}>
              {/* Modal header */}
              <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#3b82f6", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Mapping Suggestions
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginTop: 4 }}>
                  {suggestModal.field}
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                  Select how this field should be derived from the ERP
                </div>
              </div>

              {/* Options */}
              <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 10, maxHeight: 400, overflowY: "auto" }}>
                {suggestions.map((opt) => {
                  const isSelected = currentSelection === opt.id;
                  const conf = CONFIDENCE_COLORS[opt.confidence];
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelect(opt.id)}
                      style={{
                        border: `2px solid ${isSelected ? "#3b82f6" : "#e2e8f0"}`,
                        borderRadius: 10, padding: "14px 16px",
                        cursor: "pointer", background: isSelected ? "#eff6ff" : "#fff",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {/* Radio */}
                          <div style={{
                            width: 16, height: 16, borderRadius: "50%",
                            border: `2px solid ${isSelected ? "#3b82f6" : "#cbd5e1"}`,
                            background: isSelected ? "#3b82f6" : "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0,
                          }}>
                            {isSelected && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{opt.label}</span>
                        </div>
                        {/* Confidence badge */}
                        <span style={{
                          fontSize: 10, fontWeight: 600,
                          background: conf.bg, color: conf.text,
                          padding: "2px 8px", borderRadius: 20,
                          display: "flex", alignItems: "center", gap: 4,
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: "50%", background: conf.dot }} />
                          {opt.confidence}
                        </span>
                      </div>

                      {/* Source */}
                      {opt.source !== "Manual" && opt.source !== "—" && (
                        <div style={{
                          fontSize: 11, color: "#1d4ed8",
                          background: "#eff6ff", borderRadius: 5,
                          padding: "4px 10px", marginBottom: 6,
                          display: "inline-flex", alignItems: "center", gap: 5,
                        }}>
                          <span>📂</span> {opt.source}
                        </div>
                      )}

                      {/* Logic */}
                      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5 }}>
                        {opt.logic}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div style={{
                padding: "14px 24px", borderTop: "1px solid #f1f5f9",
                display: "flex", justifyContent: "flex-end", gap: 10,
              }}>
                <button
                  onClick={() => setSuggestModal(null)}
                  style={{
                    background: "#fff", border: "1px solid #e2e8f0",
                    borderRadius: 7, padding: "8px 18px",
                    fontSize: 13, color: "#64748b", cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!currentSelection}
                  style={{
                    background: currentSelection ? "#1d4ed8" : "#e2e8f0",
                    color: currentSelection ? "#fff" : "#94a3b8",
                    border: "none", borderRadius: 7, padding: "8px 20px",
                    fontSize: 13, fontWeight: 600,
                    cursor: currentSelection ? "pointer" : "not-allowed",
                    transition: "all 0.15s",
                  }}
                >
                  Confirm Selection
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
