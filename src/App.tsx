import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, AppWindow, Bell, BookOpen, ChevronDown, CircleHelp, Code2, Command,
  CreditCard, Database, ExternalLink, FileKey2, Fingerprint, Gauge, Globe2,
  LayoutDashboard, LockKeyhole, LogOut, Menu, Plus, Search, Settings, Shield,
  ShieldAlert, Users, X, Zap
} from "lucide-react";

type User = { id: string; email: string; displayName: string; role: string };
type Application = { id: string; name: string; description: string; version: string; status: string; created_at: string };
const nav = [
  { label: "Workspace", items: [
    { name: "Overview", icon: LayoutDashboard }, { name: "Applications", icon: AppWindow },
    { name: "Licenses", icon: FileKey2 }, { name: "Users", icon: Users }, { name: "Devices", icon: Fingerprint }
  ]},
  { label: "Developer", items: [
    { name: "API & SDK", icon: Code2 }, { name: "Documentation", icon: BookOpen }, { name: "API Logs", icon: Activity }
  ]},
  { label: "Security", items: [
    { name: "Security Center", icon: ShieldAlert }, { name: "Settings", icon: Settings }
  ]}
];

const tokenKey = "drago_token";
const userKey = "drago_user";

async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem(tokenKey);
  const response = await fetch(`/api/${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

function App() {
  const [page, setPage] = useState("Overview");
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(userKey) || "null"); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) || "");
  const [health, setHealth] = useState("Checking");
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [showAuth, setShowAuth] = useState(!localStorage.getItem(tokenKey));
  const [authMode, setAuthMode] = useState<"login"|"register">("register");
  const [mobileNav, setMobileNav] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [appName, setAppName] = useState("");
  const [appDesc, setAppDesc] = useState("");

  useEffect(() => { api("health").then(() => setHealth("Connected")).catch(() => setHealth("Not configured")); }, []);
  useEffect(() => {
    if (!token) return;
    api("me").then((d) => { setUser(d.user); localStorage.setItem(userKey, JSON.stringify(d.user)); })
      .catch(() => { localStorage.removeItem(tokenKey); setToken(""); setUser(null); setShowAuth(true); });
  }, [token]);
  useEffect(() => {
    if (!token) return;
    api("applications").then((d) => setApps(d.applications || [])).catch((e) => setNotice(e.message));
  }, [token]);

  const initials = useMemo(() => (user?.displayName || user?.email || "D").slice(0, 1).toUpperCase(), [user]);

  async function submitAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setNotice("");
    const form = new FormData(e.currentTarget);
    try {
      const endpoint = authMode === "register" ? "auth/register" : "auth/login";
      const body = authMode === "register"
        ? { email: String(form.get("email")), password: String(form.get("password")), displayName: String(form.get("name")) }
        : { email: String(form.get("email")), password: String(form.get("password")) };
      const data = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
      localStorage.setItem(tokenKey, data.token); localStorage.setItem(userKey, JSON.stringify(data.user));
      setToken(data.token); setUser(data.user); setShowAuth(false); setNotice("Welcome to DRAGO AUTH.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Authentication failed."); }
    finally { setLoading(false); }
  }

  async function createApplication(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try {
      await api("applications", { method: "POST", body: JSON.stringify({ name: appName, description: appDesc }) });
      const data = await api("applications"); setApps(data.applications || []); setShowCreate(false); setAppName(""); setAppDesc(""); setNotice("Application created.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not create application."); }
    finally { setLoading(false); }
  }

  function logout() { localStorage.removeItem(tokenKey); localStorage.removeItem(userKey); setToken(""); setUser(null); setShowAuth(true); }

  const stats = [
    { label: "Applications", value: String(apps.length), icon: AppWindow, change: "Your workspace" },
    { label: "Active licenses", value: "—", icon: FileKey2, change: "License analytics coming next" },
    { label: "Registered users", value: "—", icon: Users, change: "Application user metrics" },
    { label: "API status", value: health, icon: Activity, change: "Live health check" }
  ];

  return <div className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand">
        <img src="https://raw.githubusercontent.com/itzmahadi009a-arch/MEHEDI-LOGO/main/MEHEDI%20LOGO.ico" />
        <div><strong>DRAGO <span>AUTH</span></strong><small>DEVELOPER CONSOLE</small></div>
        <button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button>
      </div>
      <div className="workspace-switch"><div className="workspace-mark">D</div><div><b>Personal workspace</b><small>Free workspace</small></div><ChevronDown size={15}/></div>
      <nav>
        {nav.map(group => <div className="nav-group" key={group.label}>
          <p>{group.label}</p>
          {group.items.map(item => <button key={item.name} className={`nav-item ${page === item.name ? "active" : ""}`} onClick={() => {setPage(item.name);setMobileNav(false);}}>
            <item.icon size={17}/><span>{item.name}</span>{item.name === "Security Center" && <i className="nav-dot"/>}
          </button>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore developer guides and API references.</p><button onClick={() => setPage("Documentation")}>Open documentation <ExternalLink size={12}/></button></div>
        <div className="sidebar-user"><div className="avatar">{initials}</div><div className="user-meta"><b>{user?.displayName || "Guest user"}</b><small>{user?.email || "Sign in to continue"}</small></div><button title="Sign out" onClick={logout}><LogOut size={16}/></button></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="top-left"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div></div>
        <div className="top-actions"><div className={`status-pill ${health === "Connected" ? "online" : "offline"}`}><i/>{health === "Connected" ? "API Connected" : health}</div><button className="icon-button" title="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">{initials}</div></div>
      </header>

      <div className="content">
        <div className="welcome-row">
          <div><div className="eyebrow"><span/> CONTROL CENTER</div><h1>{page === "Overview" ? "Welcome back" : page}<span className="red-period">.</span></h1><p>{page === "Overview" ? "Your software ecosystem, secured in one place." : `Manage your ${page.toLowerCase()} in DRAGO AUTH.`}</p></div>
          <div className="welcome-actions"><button className="secondary-button" onClick={() => setPage("Documentation")}><BookOpen size={16}/> Documentation</button><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17}/> New application</button></div>
        </div>

        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}

        {page === "Overview" && <>
          <div className="hero-card">
            <div className="hero-grid"/>
            <div className="hero-copy"><div className="hero-tag"><Zap size={13}/> YOUR SECURITY COMMAND CENTER</div><h2>Build with confidence.<br/><span>Protect what matters.</span></h2><p>One powerful platform to authenticate users, manage licenses, and secure your applications.</p><button onClick={() => setPage("Applications")}>Explore applications <span>→</span></button></div>
            <div className="hero-orb"><div className="orb-ring ring-a"/><div className="orb-ring ring-b"/><div className="orb-core"><Shield size={48}/><span>DRAGO</span></div><div className="orb-spark spark-a"/><div className="orb-spark spark-b"/></div>
            <div className="hero-foot"><span><i/> SECURE ENVIRONMENT</span><span>DRAGO AUTH / 01</span></div>
          </div>

          <div className="section-heading"><div><h3>Workspace overview</h3><p>A live snapshot of your platform</p></div><span className="updated"><i/> LIVE DATA</span></div>
          <div className="stats-grid">
            {stats.map((s,i) => <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.07}} className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><div><s.icon size={17}/></div></div><strong>{s.value}</strong><small>{s.change}</small></motion.div>)}
          </div>

          <div className="lower-grid">
            <section className="panel applications-panel"><div className="panel-head"><div><h3>Your applications</h3><p>Software connected to your workspace</p></div><button className="text-button" onClick={() => setPage("Applications")}>View all <span>→</span></button></div>
              {apps.length ? <div className="app-list">{apps.slice(0,4).map(a => <div className="app-row" key={a.id}><div className="app-icon"><Command size={18}/></div><div className="app-info"><b>{a.name}</b><small>v{a.version} · {a.description || "No description"}</small></div><span className={`state ${a.status.toLowerCase()}`}>{a.status}</span></div>)}</div> : <div className="empty-state"><div className="empty-icon"><AppWindow size={23}/></div><b>No applications yet</b><p>Create your first application to start managing licenses.</p><button className="primary-button small" onClick={() => setShowCreate(true)}><Plus size={15}/> Create application</button></div>}
            </section>
            <section className="panel quick-panel"><div className="panel-head"><div><h3>Quick access</h3><p>Jump into your workflow</p></div></div>
              <div className="quick-links">
                <button onClick={() => setPage("Licenses")}><div className="quick-icon"><FileKey2/></div><span><b>License manager</b><small>Generate and verify keys</small></span><span className="quick-arrow">↗</span></button>
                <button onClick={() => setPage("API & SDK")}><div className="quick-icon"><Code2/></div><span><b>API & SDK</b><small>Connect your software</small></span><span className="quick-arrow">↗</span></button>
                <button onClick={() => setPage("Security Center")}><div className="quick-icon"><ShieldAlert/></div><span><b>Security center</b><small>Review protection settings</small></span><span className="quick-arrow">↗</span></button>
              </div>
            </section>
          </div>
        </>}

        {page === "Applications" && <section className="panel full-panel"><div className="panel-head"><div><h3>Applications</h3><p>Create and manage your software products.</p></div><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={16}/> New application</button></div>{apps.length ? <div className="table-wrap"><table><thead><tr><th>APPLICATION</th><th>VERSION</th><th>STATUS</th><th>CREATED</th></tr></thead><tbody>{apps.map(a=><tr key={a.id}><td><b>{a.name}</b><small>{a.description}</small></td><td>{a.version}</td><td><span className="state active">{a.status}</span></td><td>{new Date(a.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>:<div className="empty-state"><div className="empty-icon"><AppWindow size={23}/></div><b>Your application list is empty</b><p>Register a software product to start issuing secure licenses.</p><button className="primary-button small" onClick={() => setShowCreate(true)}><Plus size={15}/> Create your first app</button></div>}</section>}

        {page !== "Overview" && page !== "Applications" && <section className="panel placeholder-panel"><div className="placeholder-icon">{page === "Licenses" ? <FileKey2/> : page === "Users" ? <Users/> : page === "Devices" ? <Fingerprint/> : page === "Security Center" ? <ShieldAlert/> : page === "API & SDK" ? <Code2/> : page === "Documentation" ? <BookOpen/> : page === "API Logs" ? <Activity/> : <Settings/>}</div><div className="eyebrow">DRAGO AUTH MODULE</div><h2>{page}</h2><p>This module is part of the next implementation stage. The application shell and database-backed application management are included in this starter.</p><button className="secondary-button" onClick={() => setPage("Overview")}>Back to overview</button></section>}
        <footer><span>© 2026 DRAGO AUTH. Built for developers.</span><span><i/> SYSTEM STATUS: {health.toUpperCase()}</span></footer>
      </div>
    </main>

    {showAuth && <div className="modal-backdrop"><motion.div initial={{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}} className="auth-modal"><button className="modal-x" onClick={() => setShowAuth(false)}><X/></button><div className="auth-brand"><img src="https://raw.githubusercontent.com/itzmahadi009a-arch/MEHEDI-LOGO/main/MEHEDI%20LOGO.ico"/><b>DRAGO <span>AUTH</span></b></div><div className="eyebrow">DEVELOPER ACCESS</div><h2>{authMode === "register" ? "Create your workspace" : "Welcome back"}</h2><p>Secure access to your software ecosystem.</p><form onSubmit={submitAuth}>{authMode === "register" && <label>Display name<input name="name" placeholder="Your name" required minLength={1}/></label>}<label>Email address<input name="email" type="email" placeholder="you@example.com" required/></label><label>Password<input name="password" type="password" placeholder="At least 10 characters" required minLength={authMode === "register" ? 10 : 1}/></label><button className="primary-button auth-submit" disabled={loading}>{loading ? "Please wait..." : authMode === "register" ? "Create account" : "Sign in"} <span>→</span></button></form><div className="auth-switch">{authMode === "register" ? "Already have an account?" : "New to DRAGO AUTH?"} <button onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Sign in" : "Create account"}</button></div>{notice && <div className="auth-error">{notice}</div>}</motion.div></div>}

    {showCreate && <div className="modal-backdrop"><div className="create-modal"><button className="modal-x" onClick={() => setShowCreate(false)}><X/></button><div className="eyebrow">WORKSPACE / APPLICATIONS</div><h2>Create application</h2><p>Register a software product in your DRAGO AUTH workspace.</p><form onSubmit={createApplication}><label>Application name<input value={appName} onChange={e=>setAppName(e.target.value)} placeholder="e.g. DRAGO X PANEL" required minLength={2}/></label><label>Description<textarea value={appDesc} onChange={e=>setAppDesc(e.target.value)} placeholder="What does your application do?"/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary-button" disabled={loading}><Plus size={15}/> Create application</button></div></form></div></div>}
  </div>;
}
export default App;