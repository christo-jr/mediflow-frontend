import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import PatientsPage from './pages/PatientsPage';
import RegisterPage from './pages/RegisterPage';
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PlaceholderStepPage({ title, detail }) {
  return (
    <div className="card">
      <h1>{title}</h1>
      <p className="muted">{detail}</p>
      <p className="small muted">
        Step 1 (Auth + Patients CRUD) is active. Share controller routes & DTO keys for this module
        when ready to build.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<OverviewPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route
              path="/queue"
              element={
                <PlaceholderStepPage
                  title="Doctors, Slots, Appointments & Live Queue"
                  detail="Step 2 module — connects to appointment slots, check-in status updates, and QueueResponse (15m avg consultation)."
                />
              }
            />
            <Route
              path="/clinical"
              element={
                <PlaceholderStepPage
                  title="Consultations, Prescriptions & Pharmacy"
                  detail="Step 3 module — connects to consultations, prescription items, seeded medicines, and stock movements."
                />
              }
            />
            <Route
              path="/billing-records"
              element={
                <PlaceholderStepPage
                  title="Billing, Medical Records & Audit Logs"
                  detail="Step 4 module — connects to invoices/payments, 10MB multipart record uploads, sharing, and access logs."
                />
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}