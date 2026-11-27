import React, { useEffect, useMemo, useState } from 'react';
import {
  GraduationCap, Users, UserPlus, Search, Pencil, Trash2, X, Check,
  LayoutDashboard, BookOpen, Mail, Phone, CalendarDays, Filter,
  ChevronDown, Menu, Download, Plus, AlertCircle, CheckCircle2
} from 'lucide-react';

const STORAGE_KEY = 'campusdesk.students.v1';
const starterStudents = [
  { id: 'STU-1001', name: 'Aarav Kumar', email: 'aarav.kumar@example.com', phone: '9876543210', course: 'Computer Science', year: '2nd Year', joined: '2026-06-12' },
  { id: 'STU-1002', name: 'Diya Sharma', email: 'diya.sharma@example.com', phone: '9876501234', course: 'Information Technology', year: '1st Year', joined: '2026-07-03' },
  { id: 'STU-1003', name: 'Ishaan Patel', email: 'ishaan.patel@example.com', phone: '9988776655', course: 'Electronics', year: '3rd Year', joined: '2026-08-18' },
  { id: 'STU-1004', name: 'Meera Nair', email: 'meera.nair@example.com', phone: '9123456780', course: 'Computer Science', year: '4th Year', joined: '2026-09-02' }
];

const emptyForm = { name: '', email: '', phone: '', course: 'Computer Science', year: '1st Year' };
const courses = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Business Administration'];

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterStudents;
  } catch {
    return starterStudents;
  }
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'ST';
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function App() {
  const [students, setStudents] = useState(loadStudents);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All courses');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return students.filter(student => {
      const matchesSearch = !term || [student.name, student.email, student.id, student.course].some(value => value.toLowerCase().includes(term));
      const matchesCourse = courseFilter === 'All courses' || student.course === courseFilter;
      return matchesSearch && matchesCourse;
    });
  }, [students, search, courseFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = student => {
    setEditingId(student.id);
    setForm({ name: student.name, email: student.email, phone: student.phone, course: student.course, year: student.year });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = 'Enter a name with at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number (10–15 digits).';
    if (!form.course) next.course = 'Choose a course.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const saveStudent = event => {
    event.preventDefault();
    if (!validate()) return;
    const duplicate = students.some(student => student.email.toLowerCase() === form.email.trim().toLowerCase() && student.id !== editingId);
    if (duplicate) {
      setErrors({ email: 'A student with this email is already registered.' });
      return;
    }

    if (editingId) {
      setStudents(current => current.map(student => student.id === editingId ? { ...student, ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() } : student));
      setNotice('Student details updated successfully.');
    } else {
      const nextNumber = Math.max(1000, ...students.map(s => Number(s.id.split('-')[1]) || 1000)) + 1;
      const newStudent = {
        id: `STU-${nextNumber}`,
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        joined: new Date().toISOString().slice(0, 10)
      };
      setStudents(current => [newStudent, ...current]);
      setNotice('New student registered successfully.');
    }
    setModalOpen(false);
  };

  const deleteStudent = student => {
    if (!window.confirm(`Delete ${student.name}'s record? This cannot be undone.`)) return;
    setStudents(current => current.filter(item => item.id !== student.id));
    setNotice('Student record deleted.');
  };

  const exportCsv = () => {
    const headers = ['Student ID', 'Name', 'Email', 'Phone', 'Course', 'Year', 'Joined'];
    const rows = filteredStudents.map(s => [s.id, s.name, s.email, s.phone, s.course, s.year, s.joined]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student-records.csv';
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Student records exported as CSV.');
  };

  const updateField = event => {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: '' }));
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><GraduationCap size={22} /></div><span>Campus<span className="brand-light">Desk</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <a className="nav-link active" href="#dashboard" onClick={() => setMobileMenu(false)}><LayoutDashboard size={18} /> Dashboard</a>
          <a className="nav-link" href="#students" onClick={() => setMobileMenu(false)}><Users size={18} /> Students <span className="nav-count">{students.length}</span></a>
          <button className="nav-link nav-button" onClick={openAdd}><UserPlus size={18} /> Register student</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><BookOpen size={18}/></div><strong>Keep records organised</strong><p>Your student data is saved in this browser automatically.</p></div>
          <div className="profile"><div className="profile-avatar">AD</div><div><strong>Administrator</strong><small>Campus manager</small></div><ChevronDown size={16}/></div>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
      <main className="main-content" id="dashboard">
        <header className="topbar">
          <button className="mobile-menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu"><Menu size={21}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>Dashboard</strong></div>
          <div className="topbar-right"><span className="live-dot"></span><span className="saved-label">Local data storage active</span><div className="top-avatar">AD</div></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow">OVERVIEW</div><h1>Student dashboard</h1><p className="subtitle">Manage registrations, student information and academic records.</p></div>
            <button className="primary-btn" onClick={openAdd}><Plus size={18}/> Add new student</button>
          </section>

          <section className="stats-grid" aria-label="Student statistics">
            <StatCard label="Total students" value={students.length} icon={<Users size={20}/>} tone="purple" note="Registered records"/>
            <StatCard label="Courses offered" value={new Set(students.map(s => s.course)).size} icon={<BookOpen size={20}/>} tone="blue" note="Across all programmes"/>
            <StatCard label="New this month" value={students.filter(s => s.joined.slice(0, 7) === new Date().toISOString().slice(0, 7)).length} icon={<UserPlus size={20}/>} tone="green" note="Recent registrations"/>
          </section>

          <section className="panel" id="students">
            <div className="panel-heading"><div><h2>Student records</h2><p>View and manage all registered students.</p></div><button className="outline-btn export-btn" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
            <div className="toolbar">
              <div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, ID or course..." aria-label="Search students"/>{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15}/></button>}</div>
              <label className="filter-box"><Filter size={16}/><select value={courseFilter} onChange={e => setCourseFilter(e.target.value)} aria-label="Filter by course"><option>All courses</option>{courses.map(course => <option key={course}>{course}</option>)}</select></label>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>COURSE</th><th>YEAR</th><th>JOINED</th><th className="actions-heading">ACTIONS</th></tr></thead>
                <tbody>
                  {filteredStudents.map(student => <tr key={student.id}>
                    <td><div className="student-cell"><div className="student-avatar">{initials(student.name)}</div><div><strong>{student.name}</strong><small><Mail size={12}/>{student.email}</small></div></div></td>
                    <td><span className="student-id">{student.id}</span></td>
                    <td><span className="course-pill">{student.course}</span></td>
                    <td>{student.year}</td>
                    <td className="date-cell">{formatDate(student.joined)}</td>
                    <td><div className="row-actions"><button className="icon-btn edit-btn" onClick={() => openEdit(student)} title="Edit student" aria-label={`Edit ${student.name}`}><Pencil size={16}/></button><button className="icon-btn delete-btn" onClick={() => deleteStudent(student)} title="Delete student" aria-label={`Delete ${student.name}`}><Trash2 size={16}/></button></div></td>
                  </tr>)}
                  {filteredStudents.length === 0 && <tr><td colSpan="6"><div className="empty-state"><div className="empty-icon"><Users size={24}/></div><strong>No students found</strong><p>Try changing your search or course filter.</p><button className="text-btn" onClick={() => {setSearch(''); setCourseFilter('All courses');}}>Clear filters</button></div></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="panel-footer"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="footer-note"><CheckCircle2 size={14}/> Changes save automatically</span></div>
          </section>
          <footer className="footer">© {new Date().getFullYear()} CampusDesk <span>Student Registration & Management</span></footer>
        </div>
      </main>

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => {if (e.target === e.currentTarget) setModalOpen(false);}}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-header"><div><div className="eyebrow">{editingId ? 'UPDATE RECORD' : 'NEW REGISTRATION'}</div><h2 id="modal-title">{editingId ? 'Edit student details' : 'Register a student'}</h2><p>Enter the student information below.</p></div><button className="close-btn" onClick={() => setModalOpen(false)} aria-label="Close"><X size={20}/></button></div>
          <form onSubmit={saveStudent} noValidate>
            <div className="form-grid">
              <FormField label="Full name" error={errors.name}><input name="name" value={form.name} onChange={updateField} placeholder="e.g. Riya Kumar" autoFocus /></FormField>
              <FormField label="Email address" error={errors.email}><input name="email" type="email" value={form.email} onChange={updateField} placeholder="student@example.com" /></FormField>
              <FormField label="Phone number" error={errors.phone}><input name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="10-digit phone number" /></FormField>
              <FormField label="Course" error={errors.course}><select name="course" value={form.course} onChange={updateField}>{courses.map(course => <option key={course}>{course}</option>)}</select></FormField>
              <FormField label="Academic year"><select name="year" value={form.year} onChange={updateField}>{['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'].map(year => <option key={year}>{year}</option>)}</select></FormField>
            </div>
            <div className="form-hint"><AlertCircle size={15}/> All fields are required. Email addresses must be unique.</div>
            <div className="modal-actions"><button type="button" className="outline-btn" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-btn"><Check size={17}/>{editingId ? 'Save changes' : 'Register student'}</button></div>
          </form>
        </section>
      </div>}

      {notice && <div className="toast"><CheckCircle2 size={18}/>{notice}</div>}
    </div>
  );
}

function StatCard({ label, value, icon, tone, note }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>;
}

function FormField({ label, error, children }) {
  return <label className={`form-field ${error ? 'has-error' : ''}`}><span>{label}</span>{children}{error && <small className="field-error">{error}</small>}</label>;
}

export default App;
