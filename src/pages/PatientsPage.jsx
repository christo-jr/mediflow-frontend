import { useEffect, useState } from 'react';
import { createPatient, deletePatient, getPatients, updatePatient } from '../api/patientsApi';

const EMPTY_FORM = {
  userId: '',
  name: '',
  dob: '',
  gender: 'MALE',
  phone: '',
  bloodGroup: 'O+',
};

const GENDER_OPTIONS = ['MALE', 'FEMALE', 'OTHER'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  const loadPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getPatients();
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (patient) => {
    setEditingId(patient.id);
    setError('');
    setErrorDetails([]);
    setSuccessMsg('');
    setForm({
      userId: patient.userId ?? '',
      name: patient.name ?? '',
      dob: patient.dob ?? '',
      gender: patient.gender ?? 'MALE',
      phone: patient.phone ?? '',
      bloodGroup: patient.bloodGroup ?? 'O+',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setErrorDetails([]);
    setSuccessMsg('');

    try {
      if (editingId !== null) {
        await updatePatient(editingId, form);
        setSuccessMsg(`Updated patient #${editingId}.`);
      } else {
        await createPatient(form);
        setSuccessMsg('Created new patient record.');
      }
      resetForm();
      await loadPatients();
    } catch (err) {
      setError(err.message || 'Could not save patient');
      setErrorDetails(err.details || []);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (patient) => {
    const confirmed = window.confirm(`Delete patient "${patient.name}" (#${patient.id})?`);
    if (!confirmed) return;

    setError('');
    setErrorDetails([]);
    setSuccessMsg('');
    try {
      await deletePatient(patient.id);
      if (editingId === patient.id) resetForm();
      setSuccessMsg(`Deleted patient #${patient.id}.`);
      await loadPatients();
    } catch (err) {
      setError(err.message || 'Could not delete patient');
      setErrorDetails(err.details || []);
    }
  };

  const filteredPatients = patients.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.name || '').toLowerCase().includes(q) ||
      String(p.phone || '').toLowerCase().includes(q) ||
      String(p.bloodGroup || '').toLowerCase().includes(q) ||
      String(p.id ?? '').includes(q)
    );
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patients Directory</h1>
          <p className="muted">Leave User ID blank for walk-in patients (stored as null).</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadPatients} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <div>{error}</div>
          {errorDetails.length > 0 && (
            <ul className="detail-list">
              {errorDetails.map((d, idx) => (
                <li key={idx}>{typeof d === 'string' ? d : JSON.stringify(d)}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <section className="card form-section">
        <div className="card-header-row">
          <h2>{editingId !== null ? `Edit Patient #${editingId}` : 'Add New Patient'}</h2>
          {editingId !== null && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="patient-form-grid">
          <div className="field">
            <label htmlFor="p-name">Full Name *</label>
            <input
              id="p-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Ananya Selvam"
            />
          </div>

          <div className="field">
            <label htmlFor="p-dob">Date of Birth *</label>
            <input
              id="p-dob"
              name="dob"
              type="date"
              required
              value={form.dob}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="p-gender">Gender *</label>
            <select id="p-gender" name="gender" value={form.gender} onChange={handleChange}>
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="p-phone">Phone *</label>
            <input
              id="p-phone"
              name="phone"
              type="tel"
              required
              value={form.phone}
              onChange={handleChange}
              placeholder="9840012345"
            />
          </div>

          <div className="field">
            <label htmlFor="p-blood">Blood Group *</label>
            <select id="p-blood" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="p-userid">Linked User ID (Optional)</label>
            <input
              id="p-userid"
              name="userId"
              type="number"
              min="1"
              value={form.userId}
              onChange={handleChange}
              placeholder="Walk-in (leave empty)"
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId !== null
                ? 'Update Patient'
                : 'Create Patient'}
            </button>
          </div>
        </form>
      </section>

      <section className="card table-section">
        <div className="table-toolbar">
          <h2>Registered Patients ({filteredPatients.length})</h2>
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, blood group, or ID..."
          />
        </div>

        {loading ? (
          <p className="muted">Loading patients...</p>
        ) : filteredPatients.length === 0 ? (
          <p className="muted">No matching patient records found.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>DOB</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Blood</th>
                  <th>User ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p) => (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td className="strong-cell">{p.name}</td>
                    <td>{p.dob || '—'}</td>
                    <td>{p.gender || '—'}</td>
                    <td>{p.phone || '—'}</td>
                    <td>
                      <span className="pill">{p.bloodGroup || '—'}</span>
                    </td>
                    <td>{p.userId != null ? p.userId : <span className="muted">Walk-in</span>}</td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(p)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}