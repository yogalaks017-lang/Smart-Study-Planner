import { createContext, useContext, useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import { api } from "./api.js";

const AuthContext = createContext(null);
const emptySession = {
  subject: "",
  topic: "",
  studyDate: "",
  duration: "",
  reminderTime: "",
};

function useAuth() {
  return useContext(AuthContext);
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loading">Loading your planner…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("study-planner-token");
    if (!token) {
      setLoading(false);
      return;
    }
    api("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => localStorage.removeItem("study-planner-token"))
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    localStorage.removeItem("study-planner-token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, loading }}>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/sessions/new" element={<ProtectedRoute><SessionForm /></ProtectedRoute>} />
        <Route path="/sessions/:id/edit" element={<ProtectedRoute><SessionForm /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { token, user } = await api(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("study-planner-token", token);
      setUser(user);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link className="brand brand-light" to="/login"><span className="brand-mark">✳</span> studyspace</Link>
        <div className="aside-copy">
          <span className="eyebrow">YOUR SPACE TO GROW</span>
          <h1>Small steps.<br />Big progress.</h1>
          <p>Make room for what matters. Your next great study session starts here.</p>
        </div>
        <div className="aside-note">A little focus goes a long way <span>✦</span></div>
        <div className="decor decor-one" /><div className="decor decor-two" />
      </section>
      <section className="auth-content">
        <div className="auth-form-wrap">
          <span className="form-kicker">{isRegister ? "A FRESH START" : "WELCOME BACK"}</span>
          <h2>{isRegister ? "Create your account" : "Let’s get focused."}</h2>
          <p className="muted">{isRegister ? "Set up your space and start planning." : "Sign in to pick up where you left off."}</p>
          <form onSubmit={submit} className="form-stack">
            {isRegister && <label>Your name<input autoComplete="name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jamie Parker" /></label>}
            <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Password<input type="password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 8 : undefined} maxLength={128} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary button-wide" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"} <span>↗</span></button>
          </form>
          <p className="switch-auth">{isRegister ? "Already have an account?" : "New to StudySpace?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
        </div>
      </section>
    </main>
  );
}

function AppShell({ children, active = "" }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/"><span className="brand-mark">✳</span> studyspace</Link>
        <div className="nav-caption">WORKSPACE</div>
        <Link className={`nav-link ${active === "home" ? "selected" : ""}`} to="/"><span className="nav-icon">⌂</span> Overview</Link>
        <Link className={`nav-link ${active === "new" ? "selected" : ""}`} to="/sessions/new"><span className="nav-icon">＋</span> Plan a session</Link>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div><div className="profile-text"><strong>{user?.name}</strong><span>My study space</span></div><button className="logout-button" onClick={() => { logout(); navigate("/login"); }} aria-label="Log out" title="Log out">↗</button></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark">✳</span> studyspace</div><span className="topbar-date">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</span><div className="topbar-user"><span>{user?.name}</span><div className="avatar avatar-small">{user?.name?.charAt(0).toUpperCase()}</div></div></header>
        {children}
      </main>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    api("/dashboard")
      .then(setData)
      .catch((requestError) => setError(requestError.message));
  }, [refresh]);

  async function changeStatus(session, status) {
    try {
      await api(`/study-sessions/${session._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setRefresh((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteSession(session) {
    if (!window.confirm(`Delete "${session.topic}"? This cannot be undone.`)) return;
    try {
      await api(`/study-sessions/${session._id}`, { method: "DELETE" });
      setRefresh((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return (
    <AppShell active="home">
      <div className="page-content">
        <section className="welcome-row">
          <div><div className="eyebrow">YOUR STUDY DASHBOARD</div><h1>Good to see you, {user?.name?.split(" ")[0]} <span className="wave">✦</span></h1><p className="muted">{dateLabel} · one session at a time.</p></div>
          <Link className="button button-primary" to="/sessions/new"><span>＋</span> Plan a session</Link>
        </section>
        {error && <p className="inline-error" role="alert">{error}<button onClick={() => setError("")}>Dismiss</button></p>}
        {!data ? <div className="loading-card">Loading your study overview…</div> : <>
          <section className="stats-grid">
            <StatCard label="Today's progress" value={`${data.todayCompletedSessions}/${data.todayTotalSessions}`} icon="▤" accent="mint" />
            <StatCard label="Completed today" value={data.todayCompletedSessions} icon="✓" accent="lavender" />
            <StatCard label="Minutes focused today" value={data.todayCompletedMinutes} suffix="min" icon="◷" accent="peach" />
            <StatCard label="Still to do today" value={data.today.filter((item) => item.status === "Pending").length} icon="◎" accent="yellow" />
          </section>
          <div className="dashboard-columns">
            <section className="content-card today-card">
              <div className="section-heading"><div><span className="eyebrow">YOUR PLAN</span><h2>Today’s sessions</h2></div><span className="count-pill">{data.today.length} planned</span></div>
              {data.today.length ? <div className="session-list">{data.today.map((session) => <SessionRow key={session._id} session={session} onStatus={changeStatus} onDelete={deleteSession} />)}</div> : <EmptyState title="A clear schedule" text="No sessions planned for today. Add one when you’re ready." />}
            </section>
            <div className="right-column">
              <section className="focus-card"><div className="focus-icon">✦</div><span className="eyebrow">A GENTLE NUDGE</span><h2>Progress, not perfection.</h2><p>Every focused minute is a step closer to your goals. Keep showing up for yourself.</p></section>
              <section className="content-card attention-card"><div className="section-heading"><div><span className="eyebrow">NEEDS YOUR ATTENTION</span><h2>Due & overdue</h2></div><span className="attention-count">{data.dueNow.length + data.overdue.length}</span></div>
                {data.dueNow.length || data.overdue.length ? <div className="attention-list">{data.dueNow.map((item) => <AttentionItem key={item._id} item={item} label="Due now" />)}{data.overdue.map((item) => <AttentionItem key={item._id} item={item} label="Overdue" />)}</div> : <p className="quiet-note">Nothing overdue. You’re right on track ✨</p>}
              </section>
            </div>
          </div>
          <section className="content-card completed-card"><div className="section-heading"><div><span className="eyebrow">LOOK AT YOU GO</span><h2>Completed today</h2></div><span className="count-pill done-pill">{data.completedToday.length} done</span></div>
            {data.completedToday.length ? <div className="completed-chips">{data.completedToday.map((item) => <span className="completed-chip" key={item._id}>✓ <strong>{item.subject}</strong><span>{item.duration} min</span></span>)}</div> : <p className="quiet-note">Your wins will show up here as you complete sessions.</p>}
          </section>
        </>}
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, suffix, icon, accent }) {
  return <article className="stat-card"><div className={`stat-icon ${accent}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}<span>{suffix}</span></div></article>;
}

function SessionRow({ session, onStatus, onDelete }) {
  const navigate = useNavigate();
  const time = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(`${session.studyDate.slice(0, 10)}T${session.reminderTime}:00`));
  return <article className={`session-row ${session.status === "Completed" ? "session-done" : ""}`}>
    <button className={`check-button ${session.status === "Completed" ? "checked" : ""}`} onClick={() => onStatus(session, session.status === "Completed" ? "Pending" : "Completed")} aria-label={`Mark ${session.topic} ${session.status === "Completed" ? "pending" : "completed"}`}>{session.status === "Completed" ? "✓" : ""}</button>
    <div className="session-time">{time}</div><div className="session-info"><strong>{session.subject}</strong><span>{session.topic}</span></div><span className="duration">{session.duration} min</span>
    <div className="row-actions"><button title="Edit session" aria-label="Edit session" onClick={() => navigate(`/sessions/${session._id}/edit`)}>✎</button><button title="Delete session" aria-label="Delete session" onClick={() => onDelete(session)}>×</button></div>
  </article>;
}

function AttentionItem({ item, label }) {
  return <div className="attention-item"><span className={`attention-dot ${label === "Overdue" ? "dot-overdue" : ""}`} /><div><strong>{item.subject}</strong><span>{item.topic}</span></div><span className={`attention-label ${label === "Overdue" ? "overdue-label" : ""}`}>{label}</span></div>;
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><div className="empty-illustration">✳</div><strong>{title}</strong><p>{text}</p></div>;
}

function SessionForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [form, setForm] = useState(emptySession);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!editing) return;
    api(`/study-sessions/${id}`)
      .then(({ session }) => setForm({
        subject: session.subject,
        topic: session.topic,
        studyDate: session.studyDate.slice(0, 10),
        duration: String(session.duration),
        reminderTime: session.reminderTime,
        status: session.status,
      }))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [id, editing]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api(editing ? `/study-sessions/${id}` : "/study-sessions", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ ...form, duration: Number(form.duration) }),
      });
      navigate("/", { replace: true, state: { created: !editing } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const setField = (field) => (event) => setForm({ ...form, [field]: event.target.value });
  if (loading) return <AppShell><div className="page-content"><div className="loading-card">Loading your session…</div></div></AppShell>;
  return <AppShell active={!editing ? "new" : ""}>
    <div className="page-content form-page">
      <Link to="/" className="back-link">← Back to overview</Link>
      <div className="form-title"><div className="eyebrow">{editing ? "MAKE IT WORK FOR YOU" : "MAKE TIME FOR WHAT MATTERS"}</div><h1>{editing ? "Edit your session" : "Plan a study session"}</h1><p className="muted">{editing ? "A few adjustments can make all the difference." : "A little planning makes your study time count."}</p></div>
      <form className="session-form content-card" onSubmit={submit}>
        <div className="form-section-label"><span>01</span> THE STUDY PLAN</div>
        <div className="field-grid">
          <label>Subject<input required maxLength={100} value={form.subject} onChange={setField("subject")} placeholder="e.g. Biology" /></label>
          <label>Topic<input required maxLength={160} value={form.topic} onChange={setField("topic")} placeholder="e.g. Cell structure" /></label>
          <label>Study date<input type="date" required value={form.studyDate} onChange={setField("studyDate")} /></label>
          <label>Duration <span className="label-hint">(minutes)</span><input type="number" min="1" step="1" required value={form.duration} onChange={setField("duration")} placeholder="45" /></label>
          <label>Reminder time<input type="time" required value={form.reminderTime} onChange={setField("reminderTime")} /></label>
          {editing && <label>Session status<select value={form.status || "Pending"} onChange={setField("status")}><option>Pending</option><option>Completed</option></select></label>}
        </div>
        <div className="form-hint"><span>✦</span> Pick a time that gives you a moment to get settled.</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><Link className="button button-quiet" to="/">Cancel</Link><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add to my plan"} <span>↗</span></button></div>
      </form>
    </div>
  </AppShell>;
}

export default App;
