import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import { api, AuthUser, getCurrentUser, login, logout } from './api/client';

type Location = { id: number; name: string };
type Inspector = { id: number; name: string; email: string; role: string };
type Inspection = {
  id: number;
  locationId: number;
  locationName?: string;
  userId?: number | null;
  inspectorName?: string | null;
  status: boolean;
  startDate?: string | null;
  durationMinutes?: number | null;
  passed?: boolean | null;
  comments?: string | null;
};

function statusLabel(status: boolean) {
  return status ? 'Completed' : 'Yet to Start';
}

function Login({ onLogin }: { onLogin: (user: AuthUser) => void }) {
  const [email, setEmail] = useState('manager@example.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      onLogin(await login(email, password));
    } catch {
      setError('Login failed');
    }
  }
  return (
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <h1 className="h3 mb-3">Assessment Starter</h1>
      <form onSubmit={submit} className="card card-body">
        {error && <div className="alert alert-danger">{error}</div>}
        <label className="form-label">Email</label>
        <input className="form-control mb-2" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="form-label">Password</label>
        <input className="form-control mb-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-primary">Login</button>
        <p className="text-muted small mt-3 mb-0">Try manager@example.com or inspector@example.com. Password: password.</p>
      </form>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(getCurrentUser());
  const [locations, setLocations] = useState<Location[]>([]);
  const [inspectors, setInspectors] = useState<Inspector[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [createLocationId, setCreateLocationId] = useState('');
  const [assignInspectorByInspection, setAssignInspectorByInspection] = useState<Record<number, string>>({});

  const [completeId, setCompleteId] = useState<number | null>(null);
  const [completeLocationId, setCompleteLocationId] = useState('');
  const [completeStartDate, setCompleteStartDate] = useState('');
  const [completeDuration, setCompleteDuration] = useState('60');
  const [completePassed, setCompletePassed] = useState('true');
  const [completeComments, setCompleteComments] = useState('');

  async function loadData(current: AuthUser) {
    setError('');
    try {
      const [locs, list] = await Promise.all([
        api<Location[]>('/locations'),
        api<Inspection[]>('/inspections'),
      ]);
      setLocations(locs);
      setInspections(list);
      if (locs.length && !createLocationId) setCreateLocationId(String(locs[0].id));
      if (current.role === 'Manager') {
        const people = await api<Inspector[]>('/users/inspectors');
        setInspectors(people);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  }

  useEffect(() => {
    if (user) loadData(user);
  }, [user]);

  async function createInspection(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api('/inspections', {
        method: 'POST',
        body: JSON.stringify({ locationId: Number(createLocationId) }),
      });
      setMessage('Inspection created.');
      if (user) await loadData(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function assignInspection(inspectionId: number) {
    const userId = assignInspectorByInspection[inspectionId];
    if (!userId) {
      setError('Select an inspector first.');
      return;
    }
    setError('');
    setMessage('');
    try {
      await api(`/inspections/${inspectionId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ userId: Number(userId) }),
      });
      setMessage('Inspection assigned.');
      if (user) await loadData(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assign failed');
    }
  }

  function openComplete(inspection: Inspection) {
    setCompleteId(inspection.id);
    setCompleteLocationId(String(inspection.locationId));
    setCompleteStartDate(new Date().toISOString().slice(0, 16));
    setCompleteDuration('60');
    setCompletePassed('true');
    setCompleteComments('');
  }

  async function submitComplete(e: React.FormEvent) {
    e.preventDefault();
    if (completeId == null) return;
    setError('');
    setMessage('');
    try {
      await api(`/inspections/${completeId}/complete`, {
        method: 'PATCH',
        body: JSON.stringify({
          locationId: Number(completeLocationId),
          startDate: new Date(completeStartDate).toISOString(),
          durationMinutes: Number(completeDuration),
          passed: completePassed === 'true',
          comments: completeComments || undefined,
        }),
      });
      setCompleteId(null);
      setMessage('Inspection completed.');
      if (user) await loadData(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Complete failed');
    }
  }

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-0">Safety Inspections</h1>
          <div className="text-muted">
            Logged in as {user.name} ({user.role})
          </div>
        </div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => {
            logout();
            setUser(null);
          }}
        >
          Logout
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {user.role === 'Manager' && (
        <div className="card mb-4">
          <div className="card-header">Create inspection</div>
          <div className="card-body">
            <form className="row g-2 align-items-end" onSubmit={createInspection}>
              <div className="col-md-6">
                <label className="form-label">Location</label>
                <select className="form-select" value={createLocationId} onChange={(e) => setCreateLocationId(e.target.value)} required>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <button className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card mb-4">
        <div className="card-header">{user.role === 'Manager' ? 'All inspections' : 'My inspections'}</div>
        <div className="table-responsive">
          <table className="table table-striped mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Location</th>
                <th>Inspector</th>
                <th>Status</th>
                <th>Start</th>
                <th>Duration (min)</th>
                <th>Result</th>
                <th>Comments</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inspections.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-muted">
                    No inspections yet.
                  </td>
                </tr>
              )}
              {inspections.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.locationName ?? item.locationId}</td>
                  <td>{item.inspectorName ?? '—'}</td>
                  <td>{statusLabel(item.status)}</td>
                  <td>{item.startDate ? new Date(item.startDate).toLocaleString() : '—'}</td>
                  <td>{item.durationMinutes ?? '—'}</td>
                  <td>{item.passed == null ? '—' : item.passed ? 'Pass' : 'Fail'}</td>
                  <td>{item.comments ?? '—'}</td>
                  <td>
                    {user.role === 'Manager' && !item.status && (
                      <div className="d-flex gap-2">
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 140 }}
                          value={assignInspectorByInspection[item.id] ?? ''}
                          onChange={(e) =>
                            setAssignInspectorByInspection((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                        >
                          <option value="">Assign to…</option>
                          {inspectors.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name}
                            </option>
                          ))}
                        </select>
                        <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => assignInspection(item.id)}>
                          Assign
                        </button>
                      </div>
                    )}
                    {user.role === 'Inspector' && !item.status && item.userId === user.id && (
                      <button className="btn btn-sm btn-success" type="button" onClick={() => openComplete(item)}>
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {completeId != null && (
        <div className="card">
          <div className="card-header">Complete inspection #{completeId}</div>
          <div className="card-body">
            <p className="text-muted small">Duration is recorded in minutes.</p>
            <form className="row g-3" onSubmit={submitComplete}>
              <div className="col-md-6">
                <label className="form-label">Location</label>
                <select className="form-select" value={completeLocationId} onChange={(e) => setCompleteLocationId(e.target.value)} required>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Start date and time</label>
                <input
                  className="form-control"
                  type="datetime-local"
                  value={completeStartDate}
                  onChange={(e) => setCompleteStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Duration (minutes)</label>
                <input
                  className="form-control"
                  type="number"
                  min={1}
                  value={completeDuration}
                  onChange={(e) => setCompleteDuration(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Result</label>
                <select className="form-select" value={completePassed} onChange={(e) => setCompletePassed(e.target.value)}>
                  <option value="true">Pass</option>
                  <option value="false">Fail</option>
                </select>
              </div>
              <div className="col-md-12">
                <label className="form-label">Comments</label>
                <textarea className="form-control" rows={3} value={completeComments} onChange={(e) => setCompleteComments(e.target.value)} />
              </div>
              <div className="col-12 d-flex gap-2">
                <button className="btn btn-success">Save completion</button>
                <button className="btn btn-outline-secondary" type="button" onClick={() => setCompleteId(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
