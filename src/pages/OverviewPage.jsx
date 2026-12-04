import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPatients } from '../api/patientsApi';
import { useAuth } from '../context/AuthContext';

export default function OverviewPage() {
  const { email, role, userId } = useAuth();
  const [patientCount, setPatientCount] = useState(null);
  const [statusNote, setStatusNote] = useState('Checking /api/patients...');

  useEffect(() => {
    let active = true;
    getPatients()
      .then((list) => {
        if (!active) return;
        setPatientCount(Array.isArray(list) ? list.length : 0);
        setStatusNote('Connected to Spring Boot & PostgreSQL');
      })
      .catch((err) => {
        if (!active) return;
        setPatientCount(0);
        setStatusNote(err.message || 'Unable to load patients');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>MediFlow Overview</h1>
          <p className="muted">Step 1 verification: Auth + Patients CRUD wired to localhost:8080.</p>
        </div>
        <Link to="/patients" className="btn btn-primary">
          Manage Patients
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value">{patientCount === null ? '—' : patientCount}</div>
          <div className="muted small">{statusNote}</div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">Active Session</div>
          <div className="stat-value stat-sm">{role || 'USER'}</div>
          <div className="muted small">
            {email} (ID: {userId ?? '—'})
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-label">Backend Target</div>
          <div className="stat-value stat-sm">:8080</div>
          <div className="muted small">CORS enabled for :5173</div>
        </div>
      </div>
    </div>
  );
}