import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  DollarSign,
  Loader2,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  UsersRound
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const APP_NAME = import.meta.env.VITE_APP_NAME || 'ClientPulse CRM';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  website: '',
  service: 'Growth Strategy',
  priority: 'High',
  budget: '',
  message: ''
};

const services = ['Growth Strategy', 'Cloud Migration', 'UX Audit', 'Security Review'];
const priorities = ['High', 'Medium', 'Low'];

function validate(form) {
  const errors = {};

  if (form.name.trim().length < 3) errors.name = 'Enter at least 3 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid business email.';
  if (!/^[+()\-\s0-9]{7,18}$/.test(form.phone)) errors.phone = 'Use a valid phone number.';
  if (form.company.trim().length < 2) errors.company = 'Company name is required.';
  if (form.website && !/^https?:\/\/[\w.-]+\.[a-z]{2,}/i.test(form.website)) {
    errors.website = 'Start with https:// or http://';
  }
  if (!form.budget || Number(form.budget) < 500) errors.budget = 'Minimum project budget is 500.';
  if (form.message.trim().length < 20) errors.message = 'Share at least 20 characters of context.';

  return errors;
}

async function requestJson(path, options = {}) {
  if (!API_BASE_URL?.startsWith('https://')) {
    throw new Error('The API base URL must use HTTPS. Check your .env file.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}. Please try again.`);
  }

  return response.json();
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [apiError, setApiError] = useState('');
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [apiStats, setApiStats] = useState({ calls: 0, failures: 0, submissions: 0 });
  const [latestClientId, setLatestClientId] = useState(null);

  const formErrors = useMemo(() => validate(form), [form]);
  const completion = Math.round(((Object.keys(initialForm).length - Object.keys(formErrors).length) / Object.keys(initialForm).length) * 100);

  useEffect(() => {
    let active = true;

    async function loadClients() {
      try {
        setApiError('');
        setApiStats((stats) => ({ ...stats, calls: stats.calls + 1 }));
        const data = await requestJson('/users');
        if (active) {
          setClients(data.slice(0, 4).map((client) => ({
            ...client,
            source: 'API sample',
            project: {
              service: 'Account Review',
              priority: 'Medium',
              budget: 1200 + client.id * 350,
              message: client.company.catchPhrase
            }
          })));
        }
      } catch (error) {
        if (active) {
          setApiError(error.message);
          setApiStats((stats) => ({ ...stats, failures: stats.failures + 1 }));
        }
      } finally {
        if (active) setLoadingClients(false);
      }
    }

    loadClients();
    return () => {
      active = false;
    };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitResult(null);
  }

  function markTouched(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched(Object.keys(initialForm).reduce((all, key) => ({ ...all, [key]: true }), {}));
    setSubmitResult(null);

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      setSubmitting(true);
      setApiError('');
      const payload = {
        name: form.name.trim(),
        username: form.company.trim().replace(/\s+/g, '').toLowerCase(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        website: form.website || 'https://clientpulse.example',
        company: { name: form.company.trim(), catchPhrase: `${form.service} - ${form.priority} priority` },
        project: {
          service: form.service,
          priority: form.priority,
          budget: Number(form.budget),
          message: form.message.trim()
        }
      };

      setApiStats((stats) => ({ ...stats, calls: stats.calls + 1 }));
      const created = await requestJson('/users', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      const localClientId = `local-${Date.now()}`;
      setSubmitResult(created);
      setLatestClientId(localClientId);
      setClients((currentClients) => [
        {
          ...payload,
          id: localClientId,
          apiReceiptId: created.id,
          source: 'New intake'
        },
        ...currentClients
      ].slice(0, 4));
      setApiStats((stats) => ({ ...stats, submissions: stats.submissions + 1 }));
      setForm(initialForm);
      setTouched({});
      setErrors({});
    } catch (error) {
      setApiError(error.message);
      setApiStats((stats) => ({ ...stats, failures: stats.failures + 1 }));
    } finally {
      setSubmitting(false);
    }
  }

  const visibleErrors = { ...errors };
  Object.entries(formErrors).forEach(([key, value]) => {
    if (touched[key]) visibleErrors[key] = value;
  });
  const httpsSuccessRate = apiStats.calls
    ? Math.round(((apiStats.calls - apiStats.failures) / apiStats.calls) * 100)
    : 100;

  return (
    <main className="app-shell">
      <section className="hero-band">
        <div className="hero-scanline" aria-hidden="true" />
        <nav className="navbar navbar-expand-lg container px-3 px-lg-0">
          <a className="navbar-brand d-flex align-items-center gap-2" href="/">
            <span className="brand-mark"><BriefcaseBusiness size={20} /></span>
            <span>{APP_NAME}</span>
          </a>
          <div className="ms-auto d-flex align-items-center gap-2 nav-status">
            <ShieldCheck size={18} />
            <span>HTTPS API connected</span>
          </div>
        </nav>

        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={16} /> Client acquisition workspace</span>
            <h1>Turn inbound leads into qualified projects.</h1>
            <p>
              A professional React intake flow with Bootstrap styling, real-time validation,
              animated feedback, and secure submission to a dummy HTTPS API.
            </p>
            <div className="hero-actions">
              <a className="btn btn-light btn-lg" href="#lead-form">
                Start intake <ArrowRight size={18} />
              </a>
              <span className="micro-proof"><Clock3 size={16} /> Typical response time: 2 minutes</span>
            </div>
          </div>

          <div className="command-panel" aria-label="Business pipeline overview">
            <div className="panel-header">
              <div>
                <span>Pipeline Health</span>
                <strong>{httpsSuccessRate}%</strong>
              </div>
              <BarChart3 size={24} />
            </div>
            <div className="pulse-chart">
              <span style={{ height: '42%' }} />
              <span style={{ height: '68%' }} />
              <span style={{ height: '54%' }} />
              <span style={{ height: '88%' }} />
              <span style={{ height: '76%' }} />
              <span style={{ height: '95%' }} />
            </div>
            <div className="pipeline-list">
              <div><CheckCircle2 size={18} /> Verified lead data</div>
              <div><CheckCircle2 size={18} /> {apiStats.submissions} intake submitted</div>
              <div><CheckCircle2 size={18} /> {apiStats.calls} HTTPS request{apiStats.calls === 1 ? '' : 's'} tracked</div>
            </div>
          </div>
        </div>
      </section>

      <section className="container workspace">
        <div className="row g-4 align-items-stretch">
          <div className="col-xl-7">
            <form id="lead-form" className="intake-card" onSubmit={handleSubmit} noValidate>
              <div className="section-heading">
                <div>
                  <span className="eyebrow dark"><UsersRound size={16} /> New opportunity</span>
                  <h2>Client intake form</h2>
                </div>
                <div className="score-ring" style={{ '--score': `${completion}%` }}>
                  <span>{completion}%</span>
                </div>
              </div>

              <div className="row g-3">
                <Field
                  icon={<UsersRound size={18} />}
                  label="Contact name"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.name}
                  placeholder="Aarav Sharma"
                />
                <Field
                  icon={<Mail size={18} />}
                  label="Business email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.email}
                  placeholder="aarav@company.com"
                />
                <Field
                  icon={<Phone size={18} />}
                  label="Phone"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.phone}
                  placeholder="+977 9800000000"
                />
                <Field
                  icon={<Building2 size={18} />}
                  label="Company"
                  name="company"
                  value={form.company}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.company}
                  placeholder="Northstar Digital"
                />

                <div className="col-md-6">
                  <label className="form-label">Service</label>
                  <select className="form-select" name="service" value={form.service} onChange={updateField}>
                    {services.map((service) => <option key={service}>{service}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Priority</label>
                  <select className="form-select" name="priority" value={form.priority} onChange={updateField}>
                    {priorities.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </div>

                <Field
                  icon={<ShieldCheck size={18} />}
                  label="Website"
                  name="website"
                  value={form.website}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.website}
                  placeholder="https://company.com"
                />
                <Field
                  icon={<BarChart3 size={18} />}
                  label="Budget"
                  name="budget"
                  type="number"
                  min="500"
                  value={form.budget}
                  onChange={updateField}
                  onBlur={markTouched}
                  error={visibleErrors.budget}
                  placeholder="2500"
                />

                <div className="col-12">
                  <label className="form-label" htmlFor="message">Project brief</label>
                  <textarea
                    className={`form-control ${visibleErrors.message ? 'is-invalid' : ''}`}
                    id="message"
                    name="message"
                    rows="4"
                    value={form.message}
                    onChange={updateField}
                    onBlur={markTouched}
                    placeholder="Describe the client goal, timeline, and expected business outcome."
                  />
                  {visibleErrors.message && <div className="invalid-feedback">{visibleErrors.message}</div>}
                </div>
              </div>

              {apiError && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mt-4 mb-0" role="alert">
                  <AlertCircle size={20} />
                  <span>{apiError}</span>
                </div>
              )}

              {submitResult && (
                <div className="success-panel mt-4">
                  <CheckCircle2 size={22} />
                  <div>
                    <strong>Lead submitted successfully.</strong>
                    <span>Dummy API created record #{submitResult.id}. Your workflow is ready for a real backend.</span>
                  </div>
                </div>
              )}

              <button className="btn btn-primary btn-lg w-100 mt-4 submit-button" type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="spin" size={20} /> : <Send size={20} />}
                {submitting ? 'Submitting securely...' : 'Submit qualified lead'}
              </button>
            </form>
          </div>

          <div className="col-xl-5">
            <aside className="client-card h-100">
              <div className="section-heading compact">
                <div>
                  <span className="eyebrow dark"><Building2 size={16} /> API data</span>
                  <h2>Live client directory</h2>
                </div>
              </div>

              {loadingClients ? (
                <div className="loading-state">
                  <Loader2 className="spin" size={28} />
                  <span>Loading users from HTTPS API...</span>
                </div>
              ) : (
                <div className="client-list">
                  {clients.map((client, index) => (
                    <article
                      className={`client-row ${client.id === latestClientId ? 'is-new' : ''}`}
                      key={client.id}
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <div className="avatar">{client.name.charAt(0)}</div>
                      <div className="client-copy">
                        <div className="client-title-line">
                          <strong>{client.name}</strong>
                          <small>{client.source}</small>
                        </div>
                        <span>{client.company.name}</span>
                        <div className="client-meta">
                          <span><BriefcaseBusiness size={14} /> {client.project.service}</span>
                          <span><ShieldCheck size={14} /> {client.project.priority}</span>
                          <span><DollarSign size={14} /> {client.project.budget}</span>
                        </div>
                      </div>
                      <a href={`mailto:${client.email}`} aria-label={`Email ${client.name}`}>
                        <Mail size={18} />
                      </a>
                    </article>
                  ))}
                </div>
              )}

              <div className="insight-strip">
                <div>
                  <strong>{clients.length}</strong>
                  <span>visible accounts</span>
                </div>
                <div>
                  <strong>{httpsSuccessRate}%</strong>
                  <span>HTTPS calls</span>
                </div>
                <div>
                  <strong>{apiStats.failures}</strong>
                  <span>silent failures</span>
                </div>
              </div>

              <div className="activity-feed">
                <span className="activity-dot" />
                <div>
                  <strong>{apiStats.submissions ? 'Latest intake synced locally' : 'Waiting for first intake'}</strong>
                  <span>
                    {apiStats.submissions
                      ? 'Dummy API returned a receipt; the CRM directory updated instantly.'
                      : 'Submit the form to watch this panel update.'}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

function Field({ icon, label, error, className = 'col-md-6', ...inputProps }) {
  const id = inputProps.name;

  return (
    <div className={className}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="input-shell">
        <span>{icon}</span>
        <input
          id={id}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          {...inputProps}
        />
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
