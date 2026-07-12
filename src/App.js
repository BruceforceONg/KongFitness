import { useState, useEffect, useCallback } from "react";

// ─── STORAGE (localStorage — works on any hosted site) ───────────────────────
const sGet = (k) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }
  catch { return null; }
};
const sSet = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; }
  catch { return false; }
};

// Session index per user (personal)
const addToSessionIndex = (username, key) => {
  const existing = sGet(`idx:sessions:${username}`) || [];
  sSet(`idx:sessions:${username}`, [...new Set([...existing, key])]);
};
const getSessionKeys = (username) => sGet(`idx:sessions:${username}`) || [];

// Global user registry
const registerUser = (username) => {
  const existing = sGet("idx:users") || [];
  if (!existing.includes(username)) sSet("idx:users", [...existing, username]);
};
const getAllUsernames = () => sGet("idx:users") || [];

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const TRAINER_USER = "james";
const TRAINER_PASS = "kong2025";
const EXERCISES = [
  "Bench Press","Incline Bench Press","Decline Bench Press","Chest Fly","Cable Fly",
  "Squat","Front Squat","Hack Squat","Leg Press","Bulgarian Split Squat",
  "Deadlift","Romanian Deadlift","Sumo Deadlift","Leg Curl","Leg Extension",
  "Shoulder Press","Lateral Raise","Front Raise","Face Pull","Upright Row",
  "Pull-Up","Lat Pulldown","Barbell Row","Cable Row","Single Arm Row",
  "Dip","Tricep Pushdown","Skull Crusher","Bicep Curl","Hammer Curl",
  "Hip Thrust","Calf Raise","Ab Rollout","Plank","Farmers Walk","Box Jump"
];

// ─── UTILS ───────────────────────────────────────────────────────────────────
const todayStr = () => new Date().toISOString().slice(0,10);
const fmtDate  = d  => new Date(d+"T12:00:00").toLocaleDateString("en-NZ",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const initials = n  => n.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
const e1rm     = (w,r) => r<=0?0:r===1?w:Math.round(w*(1+r/30));

// ─── ICONS ───────────────────────────────────────────────────────────────────
const IC={
  Dumbbell:()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6.5 6.5h11M6.5 17.5h11M4 9v6M8 7v10M16 7v10M20 9v6"/></svg>,
  Plus:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Trash:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>,
  Check:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  ChevR:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>,
  ChevD:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>,
  User:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Shield:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Chart:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  Calendar:()=><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Logout:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Program:()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  Target:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  Star:()=><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
};

// ─── CSS ─────────────────────────────────────────────────────────────────────
const CSS=`
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --black:#0a0a0a;--dark:#111111;--dark2:#191919;--dark3:#222222;
  --border:#2c2c2c;--border2:#3a3a3a;--grey:#888;--grey2:#555;
  --silver:#ccc;--white:#f5f5f5;--pure:#fff;--r:8px;
}
body{background:var(--black);color:var(--white);font-family:'Inter',sans-serif;min-height:100vh;-webkit-font-smoothing:antialiased;}
.app{min-height:100vh;display:flex;flex-direction:column;}
.hdr{background:var(--dark);border-bottom:1px solid var(--border);height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;position:sticky;top:0;z-index:200;}
.hdr-brand{display:flex;align-items:center;gap:10px;}
.hdr-icon{width:34px;height:34px;background:var(--white);border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--black);flex-shrink:0;}
.hdr-word{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:var(--white);}
.hdr-word span{color:var(--grey);}
.hdr-right{display:flex;align-items:center;gap:8px;}
.user-chip{display:flex;align-items:center;gap:6px;background:var(--dark2);border:1px solid var(--border);padding:5px 10px 5px 8px;border-radius:20px;font-size:12px;color:var(--silver);}
.badge{font-size:9px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:2px 6px;border-radius:3px;}
.badge-t{background:var(--white);color:var(--black);}
.badge-c{background:var(--dark3);color:var(--grey);border:1px solid var(--border2);}
.nav{background:var(--dark);border-bottom:1px solid var(--border);display:flex;gap:2px;padding:10px 14px;overflow-x:auto;}
.nav-btn{padding:7px 14px;border:none;background:transparent;color:var(--grey);font-size:12px;font-weight:600;letter-spacing:.3px;border-radius:6px;cursor:pointer;white-space:nowrap;transition:all .12s;text-transform:uppercase;}
.nav-btn.on{background:var(--white);color:var(--black);}
.nav-btn:hover:not(.on){color:var(--silver);background:var(--dark2);}
.main{flex:1;padding:18px;max-width:860px;margin:0 auto;width:100%;}
.card{background:var(--dark);border:1px solid var(--border);border-radius:var(--r);padding:18px;margin-bottom:14px;}
.card-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}
.card-title{font-size:13px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--silver);display:flex;align-items:center;gap:7px;}
.card-sub{font-size:12px;color:var(--grey);margin-top:3px;}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 16px;border-radius:var(--r);font-size:13px;font-weight:600;cursor:pointer;border:none;transition:all .12s;letter-spacing:.2px;font-family:inherit;}
.btn-white{background:var(--white);color:var(--black);}
.btn-white:hover{background:var(--pure);}
.btn-outline{background:transparent;color:var(--silver);border:1px solid var(--border2);}
.btn-outline:hover{border-color:var(--grey);color:var(--white);}
.btn-ghost{background:transparent;color:var(--grey);border:none;}
.btn-ghost:hover{color:var(--silver);}
.btn-full{width:100%;}
.btn-sm{padding:6px 11px;font-size:11px;}
.btn:disabled{opacity:.45;cursor:not-allowed;}
.field{margin-bottom:14px;}
.lbl{display:block;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--grey2);margin-bottom:6px;}
.inp{width:100%;background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);padding:9px 13px;color:var(--white);font-size:13px;outline:none;font-family:inherit;transition:border .12s;}
.inp:focus{border-color:var(--silver);}
.inp::placeholder{color:var(--grey2);}
.sel{width:100%;background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);padding:9px 13px;color:var(--white);font-size:13px;outline:none;appearance:none;cursor:pointer;font-family:inherit;}
.sel:focus{border-color:var(--silver);}
select option{background:#1a1a1a;}
.divider{height:1px;background:var(--border);margin:14px 0;}
.auth-wrap{display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px;background:var(--black);}
.auth-card{background:var(--dark);border:1px solid var(--border);border-radius:12px;padding:38px 32px;width:100%;max-width:380px;}
.auth-logo{display:flex;flex-direction:column;align-items:center;margin-bottom:30px;gap:10px;}
.auth-mark{width:52px;height:52px;background:var(--white);border-radius:10px;display:flex;align-items:center;justify-content:center;color:var(--black);}
.auth-word{font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:4px;color:var(--white);}
.auth-tag{font-size:11px;color:var(--grey);letter-spacing:1px;text-transform:uppercase;}
.auth-tabs{display:flex;border:1px solid var(--border);border-radius:var(--r);overflow:hidden;margin-bottom:22px;}
.auth-tab{flex:1;padding:8px;background:transparent;border:none;color:var(--grey);font-size:12px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;cursor:pointer;transition:all .12s;font-family:inherit;}
.auth-tab.on{background:var(--white);color:var(--black);}
.err{background:rgba(255,80,80,.08);border:1px solid rgba(255,80,80,.25);color:#ff7070;padding:9px 13px;border-radius:var(--r);font-size:12px;margin-bottom:14px;}
.ex-block{background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);padding:14px;margin-bottom:10px;}
.ex-block-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}
.ex-name{font-size:14px;font-weight:700;color:var(--white);}
.grid-hd{display:grid;grid-template-columns:26px 1fr 1fr 68px 30px;gap:5px;margin-bottom:5px;}
.grid-hd span{font-size:9px;font-weight:700;letter-spacing:.7px;text-transform:uppercase;color:var(--grey2);text-align:center;}
.set-row{display:grid;grid-template-columns:26px 1fr 1fr 68px 30px;gap:5px;align-items:center;margin-bottom:5px;}
.set-n{font-size:11px;font-weight:600;color:var(--grey2);text-align:center;}
.set-in{background:var(--dark3);border:1px solid var(--border);border-radius:6px;padding:7px 6px;color:var(--white);font-size:13px;text-align:center;outline:none;width:100%;font-family:inherit;}
.set-in:focus{border-color:var(--silver);}
.set-e{font-size:11px;color:var(--grey);text-align:center;background:var(--dark3);border:1px solid var(--border);border-radius:6px;padding:7px 4px;}
.tick{width:28px;height:28px;border:2px solid var(--border2);border-radius:5px;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .12s;flex-shrink:0;color:transparent;}
.tick.on{background:var(--white);border-color:var(--white);color:var(--black);}
.add-set{display:flex;align-items:center;gap:5px;background:none;border:none;color:var(--grey);font-size:11px;font-weight:600;letter-spacing:.3px;cursor:pointer;padding:4px 0;margin-top:2px;text-transform:uppercase;font-family:inherit;}
.add-set:hover{color:var(--silver);}
.t-chip{display:inline-flex;align-items:center;gap:4px;background:var(--dark3);border:1px solid var(--border2);border-radius:4px;padding:3px 8px;font-size:11px;color:var(--silver);margin-top:4px;}
.sess-card{background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);margin-bottom:8px;overflow:hidden;}
.sess-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;cursor:pointer;transition:background .1s;}
.sess-hd:hover{background:var(--dark3);}
.sess-date{font-size:13px;font-weight:600;color:var(--white);}
.sess-meta{font-size:11px;color:var(--grey);margin-top:2px;}
.sess-body{padding:0 14px 14px;border-top:1px solid var(--border);}
.sess-ex{padding:10px 0;border-bottom:1px solid var(--border);}
.sess-ex:last-child{border-bottom:none;}
.sess-ex-name{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.3px;color:var(--silver);margin-bottom:6px;}
.chips{display:flex;flex-wrap:wrap;gap:5px;}
.chip{background:var(--dark3);border:1px solid var(--border);border-radius:4px;padding:3px 8px;font-size:11px;color:var(--grey);}
.stats-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-bottom:16px;}
.stat-box{background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);padding:14px 12px;}
.stat-val{font-family:'Bebas Neue',sans-serif;font-size:32px;letter-spacing:1px;color:var(--white);line-height:1;}
.stat-lbl{font-size:10px;text-transform:uppercase;letter-spacing:.7px;color:var(--grey);margin-top:3px;}
.pr-row{display:flex;align-items:center;justify-content:space-between;padding:10px 13px;background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);margin-bottom:7px;}
.pr-name{font-size:13px;font-weight:600;}
.pr-val{font-size:13px;font-weight:700;color:var(--white);}
.pr-sub{font-size:11px;color:var(--grey);}
.prog-wrap{margin-bottom:10px;}
.prog-lbl{display:flex;justify-content:space-between;font-size:11px;margin-bottom:5px;color:var(--grey);}
.prog-lbl strong{color:var(--white);}
.prog-bg{height:6px;background:var(--dark3);border-radius:3px;overflow:hidden;}
.prog-fill{height:100%;background:var(--white);border-radius:3px;transition:width .4s ease;}
.client-row{display:flex;align-items:center;justify-content:space-between;background:var(--dark2);border:1px solid var(--border);border-radius:var(--r);padding:13px 14px;margin-bottom:8px;}
.client-left{display:flex;align-items:center;gap:11px;}
.avatar{width:38px;height:38px;background:var(--dark3);border:1px solid var(--border2);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--silver);flex-shrink:0;font-family:'Bebas Neue',sans-serif;letter-spacing:1px;}
.client-name{font-size:13px;font-weight:600;}
.client-sub{font-size:11px;color:var(--grey);margin-top:2px;}
.link-btn{font-size:12px;font-weight:600;color:var(--silver);cursor:pointer;text-decoration:underline;text-underline-offset:2px;background:none;border:none;font-family:inherit;}
.link-btn:hover{color:var(--white);}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:300;display:flex;align-items:center;justify-content:center;padding:20px;}
.modal{background:var(--dark);border:1px solid var(--border2);border-radius:12px;padding:24px;width:100%;max-width:520px;max-height:88vh;overflow-y:auto;}
.modal-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;}
.modal-title{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:2px;color:var(--white);}
.small-lbl{font-size:9px;font-weight:700;letter-spacing:.7px;text-transform:uppercase;color:var(--grey2);margin-bottom:4px;display:block;}
.prog-card{background:var(--dark2);border:1px solid var(--border2);border-radius:var(--r);padding:14px;margin-bottom:10px;}
.bulk-table{width:100%;border-collapse:collapse;}
.bulk-table th{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--grey2);padding:6px 8px;text-align:left;border-bottom:1px solid var(--border);}
.bulk-table td{padding:5px 6px;vertical-align:middle;}
.bulk-table tr:not(:last-child) td{border-bottom:1px solid var(--border);}
.toast{position:fixed;bottom:20px;right:20px;background:var(--dark2);border:1px solid var(--border2);color:var(--white);padding:11px 16px;border-radius:var(--r);font-size:13px;font-weight:500;z-index:9999;display:flex;align-items:center;gap:8px;box-shadow:0 8px 32px rgba(0,0,0,.6);animation:slideUp .2s ease;}
@keyframes slideUp{from{transform:translateY(10px);opacity:0;}to{transform:translateY(0);opacity:1;}}
.toast-dot{width:7px;height:7px;background:var(--white);border-radius:50%;flex-shrink:0;}
.empty{text-align:center;padding:40px 20px;color:var(--grey);}
.empty-icon{font-size:32px;margin-bottom:12px;}
.empty-title{font-size:15px;font-weight:600;color:var(--silver);margin-bottom:5px;}
.empty-sub{font-size:12px;}
.sec-lbl{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--grey2);margin-bottom:9px;}
.row{display:flex;align-items:center;gap:8px;}
.mt8{margin-top:8px;}.mt12{margin-top:12px;}.mt16{margin-top:16px;}
.text-grey{color:var(--grey);font-size:12px;}
@media(max-width:480px){.hdr-word{font-size:18px;}.stats-row{grid-template-columns:1fr 1fr;}}
`;

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [user,setUser]     = useState(()=>{ try{ const u=sessionStorage.getItem("kf_user"); return u?JSON.parse(u):null; }catch{return null;} });
  const [tab,setTab]       = useState("log");
  const [toast,setToast]   = useState(null);

  const notify = msg => { setToast(msg); setTimeout(()=>setToast(null),2800); };

  const login = (u) => {
    try{ sessionStorage.setItem("kf_user", JSON.stringify(u)); }catch{}
    setUser(u);
    setTab(u.role==="trainer"?"log":"program");
  };
  const logout = () => {
    try{ sessionStorage.removeItem("kf_user"); }catch{}
    setUser(null); setTab("log");
  };

  const TRAINER_TABS=[{k:"log",l:"Log"},{k:"history",l:"History"},{k:"progress",l:"Progress"},{k:"clients",l:"Clients"}];
  const CLIENT_TABS=[{k:"program",l:"My Program"},{k:"log",l:"Log"},{k:"history",l:"History"},{k:"progress",l:"Progress"}];
  const tabs = user?.role==="trainer" ? TRAINER_TABS : CLIENT_TABS;

  if (!user) return (
    <><style>{CSS}</style>
      <AuthScreen onLogin={login}/>
      {toast&&<div className="toast"><div className="toast-dot"/>{toast}</div>}
    </>
  );

  return (
    <><style>{CSS}</style>
      <div className="app">
        <header className="hdr">
          <div className="hdr-brand">
            <div className="hdr-icon"><IC.Dumbbell/></div>
            <span className="hdr-word">KONG<span>FITNESS</span></span>
          </div>
          <div className="hdr-right">
            <div className="user-chip">
              {user.role==="trainer"?<IC.Shield/>:<IC.User/>}
              {user.name}
              <span className={`badge ${user.role==="trainer"?"badge-t":"badge-c"}`}>{user.role==="trainer"?"Trainer":"Client"}</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={logout}><IC.Logout/></button>
          </div>
        </header>
        <nav className="nav">
          {tabs.map(t=><button key={t.k} className={`nav-btn${tab===t.k?" on":""}`} onClick={()=>setTab(t.k)}>{t.l}</button>)}
        </nav>
        <main className="main">
          {tab==="program"  && user.role==="client"  && <ClientProgram username={user.username} onStart={()=>setTab("log")}/>}
          {tab==="log"      && <LogWorkout user={user} notify={notify}/>}
          {tab==="history"  && <History username={user.username}/>}
          {tab==="progress" && <Progress username={user.username}/>}
          {tab==="clients"  && user.role==="trainer" && <Clients notify={notify}/>}
        </main>
      </div>
      {toast&&<div className="toast"><div className="toast-dot"/>{toast}</div>}
    </>
  );
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode,setMode] = useState("login");
  const [f,setF]       = useState({name:"",username:"",password:""});
  const [err,setErr]   = useState("");
  const [busy,setBusy] = useState(false);
  const set = (k,v) => setF(p=>({...p,[k]:v}));

  const login = () => {
    setErr(""); setBusy(true);
    const u = f.username.trim().toLowerCase();
    if (!u||!f.password){setErr("Enter username and password.");setBusy(false);return;}
    if (u===TRAINER_USER&&f.password===TRAINER_PASS){onLogin({username:u,name:"James",role:"trainer"});return;}
    const rec = sGet(`user:${u}`);
    if (!rec){setErr("Account not found.");setBusy(false);return;}
    if (rec.password!==f.password){setErr("Incorrect password.");setBusy(false);return;}
    onLogin({username:u,name:rec.name,role:"client"});
  };

  const register = () => {
    setErr(""); setBusy(true);
    const u = f.username.trim().toLowerCase().replace(/[^a-z0-9]/g,"");
    const {name,password}=f;
    if (!name||!u||!password){setErr("Fill in all fields.");setBusy(false);return;}
    if (u.length<3){setErr("Username needs 3+ characters.");setBusy(false);return;}
    if (password.length<4){setErr("Password needs 4+ characters.");setBusy(false);return;}
    if (u===TRAINER_USER){setErr("That username is reserved.");setBusy(false);return;}
    if (sGet(`user:${u}`)){setErr("Username taken.");setBusy(false);return;}
    sSet(`user:${u}`,{username:u,name,password});
    registerUser(u);
    onLogin({username:u,name,role:"client"});
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-mark"><IC.Dumbbell/></div>
          <div className="auth-word">KONG FITNESS</div>
          <div className="auth-tag">Track. Lift. Progress.</div>
        </div>
        <div className="auth-tabs">
          <button className={`auth-tab${mode==="login"?" on":""}`} onClick={()=>{setMode("login");setErr("");}}>Sign In</button>
          <button className={`auth-tab${mode==="register"?" on":""}`} onClick={()=>{setMode("register");setErr("");}}>Register</button>
        </div>
        {err&&<div className="err">{err}</div>}
        {mode==="register"&&<div className="field"><label className="lbl">Full Name</label><input className="inp" placeholder="e.g. Chris Eathorne" value={f.name} onChange={e=>set("name",e.target.value)}/></div>}
        <div className="field"><label className="lbl">Username</label><input className="inp" placeholder="e.g. chris" value={f.username} onChange={e=>set("username",e.target.value)} onKeyDown={e=>e.key==="Enter"&&(mode==="login"?login():register())}/></div>
        <div className="field"><label className="lbl">Password</label><input className="inp" type="password" placeholder="••••••" value={f.password} onChange={e=>set("password",e.target.value)} onKeyDown={e=>e.key==="Enter"&&(mode==="login"?login():register())}/></div>
        <button className="btn btn-white btn-full" onClick={mode==="login"?login:register} disabled={busy}>{busy?"...":mode==="login"?"Sign In":"Create Account"}</button>
      </div>
    </div>
  );
}

// ─── CLIENT PROGRAM ───────────────────────────────────────────────────────────
function ClientProgram({ username, onStart }) {
  const prog = sGet(`program:${username}`);
  if (!prog) return (
    <div className="empty">
      <div className="empty-icon">📋</div>
      <div className="empty-title">No program assigned yet</div>
      <div className="empty-sub">James will assign your program shortly.</div>
      <button className="btn btn-outline" style={{marginTop:16}} onClick={onStart}>Log a free session</button>
    </div>
  );
  return (
    <div>
      <div className="card-hd" style={{marginBottom:14}}>
        <div><div className="card-title"><IC.Program/> {prog.name}</div>{prog.notes&&<div className="card-sub">{prog.notes}</div>}</div>
        <span className="badge badge-c" style={{fontSize:10}}>{prog.exercises?.length||0} exercises</span>
      </div>
      {prog.exercises?.map((ex,i)=>(
        <div key={i} className="prog-card">
          <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>{ex.name}</div>
          <div style={{fontSize:12,color:"var(--grey)"}}>{ex.sets} sets · {ex.reps} reps{ex.targetKg?` · Target: ${ex.targetKg}kg`:""}{ex.notes?` — ${ex.notes}`:""}</div>
        </div>
      ))}
      <button className="btn btn-white btn-full" style={{marginTop:8}} onClick={onStart}><IC.Dumbbell/> Start today's session</button>
    </div>
  );
}

// ─── LOG WORKOUT ──────────────────────────────────────────────────────────────
function LogWorkout({ user, notify }) {
  const [date,setDate]   = useState(todayStr());
  const [exs,setExs]     = useState([]);
  const [notes,setNotes] = useState("");
  const [saving,setSave] = useState(false);
  const [selEx,setSelEx] = useState(EXERCISES[0]);
  const [custom,setCust] = useState("");
  const prog = user.role==="client" ? sGet(`program:${user.username}`) : null;
  const getTarget = name => prog?.exercises?.find(e=>e.name===name)||null;

  const addEx = () => {
    const name=custom.trim()||selEx; if(!name) return;
    const t=getTarget(name);
    setExs(es=>[...es,{id:Date.now(),name,sets:[{id:Date.now()+1,weight:t?.targetKg||"",reps:t?.reps||"",done:false}]}]);
    setCust("");
  };
  const upd  = (eid,sid,k,v) => setExs(es=>es.map(e=>e.id!==eid?e:{...e,sets:e.sets.map(s=>s.id!==sid?s:{...s,[k]:v})}));
  const tick = (eid,sid)     => setExs(es=>es.map(e=>e.id!==eid?e:{...e,sets:e.sets.map(s=>s.id!==sid?s:{...s,done:!s.done})}));
  const addS = eid           => setExs(es=>es.map(e=>e.id!==eid?e:{...e,sets:[...e.sets,{id:Date.now(),weight:e.sets.at(-1)?.weight||"",reps:e.sets.at(-1)?.reps||"",done:false}]}));
  const rmEx = id            => setExs(es=>es.filter(e=>e.id!==id));

  const save = () => {
    if (!exs.length){notify("Add at least one exercise.");return;}
    setSave(true);
    const ts=Date.now();
    const key=`session:${user.username}:${ts}`;
    const sess={id:key,username:user.username,date,notes,
      exercises:exs.map(e=>({name:e.name,sets:e.sets.filter(s=>s.weight||s.reps).map(s=>({weight:+s.weight||0,reps:+s.reps||0,done:s.done}))})).filter(e=>e.sets.length>0)
    };
    sSet(key,sess);
    addToSessionIndex(user.username,key);
    setSave(false); setExs([]); setNotes("");
    notify("Session saved 💪");
  };

  const done=exs.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0);
  const total=exs.reduce((a,e)=>a+e.sets.length,0);

  return (
    <div>
      <div className="card">
        <div className="card-hd">
          <div><div className="card-title"><IC.Dumbbell/> Log Session</div><div className="card-sub">{total>0?`${done}/${total} sets done`:"Build your session"}</div></div>
          <input type="date" className="set-in" style={{width:"auto",padding:"7px 10px"}} value={date} onChange={e=>setDate(e.target.value)}/>
        </div>
        {exs.length===0&&<div className="empty" style={{padding:"20px 0"}}><div className="empty-icon">🏋️</div><div className="empty-title">No exercises added yet</div></div>}
        {exs.map(ex=>{
          const t=getTarget(ex.name);
          return (
            <div key={ex.id} className="ex-block">
              <div className="ex-block-hd">
                <div><div className="ex-name">{ex.name}</div>{t&&<div className="t-chip"><IC.Target/> Target: {t.sets}×{t.reps}{t.targetKg?` @ ${t.targetKg}kg`:""}</div>}</div>
                <button className="btn btn-ghost btn-sm" style={{color:"#555"}} onClick={()=>rmEx(ex.id)}><IC.Trash/></button>
              </div>
              <div className="grid-hd"><span>SET</span><span>KG</span><span>REPS</span><span>E1RM</span><span></span></div>
              {ex.sets.map((s,i)=>(
                <div key={s.id} className="set-row">
                  <span className="set-n">{i+1}</span>
                  <input className="set-in" type="number" min="0" placeholder="0" value={s.weight} onChange={e=>upd(ex.id,s.id,"weight",e.target.value)}/>
                  <input className="set-in" type="number" min="0" placeholder="0" value={s.reps}   onChange={e=>upd(ex.id,s.id,"reps",e.target.value)}/>
                  <span className="set-e">{s.weight&&s.reps?`${e1rm(+s.weight,+s.reps)}kg`:"—"}</span>
                  <button className={`tick${s.done?" on":""}`} onClick={()=>tick(ex.id,s.id)}>{s.done&&<IC.Check/>}</button>
                </div>
              ))}
              <button className="add-set" onClick={()=>addS(ex.id)}><IC.Plus/> Add set</button>
            </div>
          );
        })}
        <div className="divider"/>
        <div className="sec-lbl">Add Exercise</div>
        <div className="row"><select className="sel" value={selEx} onChange={e=>setSelEx(e.target.value)} style={{flex:1}}>{EXERCISES.map(e=><option key={e}>{e}</option>)}</select><button className="btn btn-outline" onClick={addEx}><IC.Plus/> Add</button></div>
        <div className="row mt8"><input className="inp" placeholder="Or type a custom exercise..." value={custom} onChange={e=>setCust(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addEx()}/><button className="btn btn-outline btn-sm" onClick={addEx} style={{flexShrink:0}}><IC.Plus/></button></div>
        {exs.length>0&&<><div className="divider"/><div className="field"><label className="lbl">Session Notes</label><input className="inp" placeholder="How did it feel?" value={notes} onChange={e=>setNotes(e.target.value)}/></div><button className="btn btn-white btn-full" onClick={save} disabled={saving}>{saving?"Saving...":`Save Session — ${exs.length} exercise${exs.length>1?"s":""}`}</button></>}
      </div>
    </div>
  );
}

// ─── HISTORY ──────────────────────────────────────────────────────────────────
function History({ username }) {
  const [open,setOpen] = useState({});
  const keys = getSessionKeys(username);
  const sessions = keys.map(k=>sGet(k)).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date));

  if (!sessions.length) return (
    <div className="empty"><div className="empty-icon">📋</div><div className="empty-title">No sessions yet</div><div className="empty-sub">Log your first session to see it here.</div></div>
  );
  return (
    <div>
      <div className="card-title" style={{marginBottom:14}}><IC.Calendar/> {sessions.length} Sessions</div>
      {sessions.map(s=>{
        const sets=s.exercises.reduce((a,e)=>a+e.sets.length,0);
        const vol=s.exercises.reduce((a,e)=>a+e.sets.reduce((b,st)=>b+st.weight*st.reps,0),0);
        const isOpen=open[s.id];
        return (
          <div key={s.id} className="sess-card">
            <div className="sess-hd" onClick={()=>setOpen(o=>({...o,[s.id]:!o[s.id]}))}>
              <div><div className="sess-date">{fmtDate(s.date)}</div><div className="sess-meta">{s.exercises.length} exercises · {sets} sets · {vol.toLocaleString()}kg vol</div></div>
              <div className="row">{isOpen?<IC.ChevD/>:<IC.ChevR/>}</div>
            </div>
            {isOpen&&<div className="sess-body">
              {s.notes&&<p style={{fontSize:12,color:"var(--grey)",fontStyle:"italic",margin:"10px 0 6px"}}>"{s.notes}"</p>}
              {s.exercises.map((ex,i)=>(
                <div key={i} className="sess-ex"><div className="sess-ex-name">{ex.name}</div><div className="chips">{ex.sets.map((st,j)=><span key={j} className="chip">{st.weight}kg × {st.reps}</span>)}</div></div>
              ))}
            </div>}
          </div>
        );
      })}
    </div>
  );
}

// ─── PROGRESS ─────────────────────────────────────────────────────────────────
function Progress({ username }) {
  const [selEx,setSelEx] = useState("");
  const keys = getSessionKeys(username);
  const sessions = keys.map(k=>sGet(k)).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date));

  const prs={};
  sessions.forEach(s=>s.exercises.forEach(ex=>{
    ex.sets.forEach(st=>{
      const est=e1rm(st.weight,st.reps);
      if(!prs[ex.name]||est>prs[ex.name].e1rm) prs[ex.name]={e1rm:est,weight:st.weight,reps:st.reps,date:s.date};
    });
  }));
  const exNames=Object.keys(prs).sort();
  const curEx=selEx||exNames[0]||"";
  const history=sessions.filter(s=>s.exercises.some(e=>e.name===curEx)).map(s=>{
    const ex=s.exercises.find(e=>e.name===curEx);
    return {date:s.date,e1rm:Math.max(...ex.sets.map(st=>e1rm(st.weight,st.reps))),heavy:Math.max(...ex.sets.map(st=>st.weight))};
  });
  const maxE=Math.max(...history.map(h=>h.e1rm),1);
  const totSess=sessions.length, totSets=sessions.reduce((a,s)=>a+s.exercises.reduce((b,e)=>b+e.sets.length,0),0);
  const totVol=sessions.reduce((a,s)=>a+s.exercises.reduce((b,e)=>b+e.sets.reduce((c,st)=>c+st.weight*st.reps,0),0),0);

  return (
    <div>
      <div className="stats-row">
        <div className="stat-box"><div className="stat-val">{totSess}</div><div className="stat-lbl">Sessions</div></div>
        <div className="stat-box"><div className="stat-val">{totSets}</div><div className="stat-lbl">Total Sets</div></div>
        <div className="stat-box"><div className="stat-val">{(totVol/1000).toFixed(1)}t</div><div className="stat-lbl">Volume</div></div>
        <div className="stat-box"><div className="stat-val">{exNames.length}</div><div className="stat-lbl">Exercises</div></div>
      </div>
      {!exNames.length?(
        <div className="empty"><div className="empty-icon">📈</div><div className="empty-title">No data yet</div><div className="empty-sub">Log sessions to see your progress.</div></div>
      ):(
        <>
          <div className="card">
            <div className="card-hd"><div className="card-title"><IC.Chart/> E1RM Trend</div></div>
            <select className="sel" value={curEx} onChange={e=>setSelEx(e.target.value)} style={{marginBottom:14}}>{exNames.map(n=><option key={n}>{n}</option>)}</select>
            {history.length<2?<div className="text-grey">Log more {curEx} sessions to see a trend.</div>
              :history.map((h,i)=><div key={i} className="prog-wrap"><div className="prog-lbl"><span>{fmtDate(h.date)}</span><strong>{h.e1rm}kg e1RM ({h.heavy}kg)</strong></div><div className="prog-bg"><div className="prog-fill" style={{width:`${(h.e1rm/maxE)*100}%`}}/></div></div>)
            }
          </div>
          <div className="card">
            <div className="card-hd"><div className="card-title"><IC.Star/> Personal Records</div></div>
            {Object.entries(prs).sort((a,b)=>b[1].e1rm-a[1].e1rm).map(([name,pr])=>(
              <div key={name} className="pr-row">
                <div><div className="pr-name">{name}</div><div className="pr-sub">{fmtDate(pr.date)}</div></div>
                <div style={{textAlign:"right"}}><div className="pr-val">{pr.e1rm}kg e1RM</div><div className="pr-sub">{pr.weight}kg × {pr.reps}</div></div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── CLIENTS ──────────────────────────────────────────────────────────────────
function Clients({ notify }) {
  const [view,setView]         = useState(null);
  const [progC,setProgC]       = useState(null);
  const [bulkOpen,setBulk]     = useState(false);
  const [tick,setTick]         = useState(0);
  const refresh = () => setTick(t=>t+1);

  const usernames = getAllUsernames();
  const clients = usernames.map(u=>{
    const rec=sGet(`user:${u}`); if(!rec) return null;
    const keys=getSessionKeys(u);
    const prog=sGet(`program:${u}`);
    return {...rec,sessionCount:keys.length,hasProgram:!!prog};
  }).filter(Boolean).sort((a,b)=>b.sessionCount-a.sessionCount);

  if (view) return (
    <div>
      <button className="btn btn-outline btn-sm" style={{marginBottom:14}} onClick={()=>setView(null)}>← Back</button>
      <div className="card-title" style={{marginBottom:4}}>{view.name}</div>
      <div className="text-grey" style={{marginBottom:14}}>@{view.username}</div>
      <History username={view.username}/>
      <Progress username={view.username}/>
    </div>
  );

  return (
    <div>
      <div className="card-hd" style={{marginBottom:14}}>
        <div className="card-title"><IC.User/> Clients ({clients.length})</div>
        <div className="row">
          <button className="btn btn-outline btn-sm" onClick={()=>setBulk(true)}><IC.Plus/> Bulk Add</button>
          <button className="btn btn-outline btn-sm" onClick={refresh}>Refresh</button>
        </div>
      </div>
      {!clients.length&&(
        <div className="empty"><div className="empty-icon">👥</div><div className="empty-title">No clients yet</div><div className="empty-sub">Use Bulk Add to register clients instantly.</div>
          <button className="btn btn-outline" style={{marginTop:16}} onClick={()=>setBulk(true)}><IC.Plus/> Bulk Add Clients</button>
        </div>
      )}
      {clients.map(c=>(
        <div key={c.username} className="client-row">
          <div className="client-left">
            <div className="avatar">{initials(c.name)}</div>
            <div><div className="client-name">{c.name}</div><div className="client-sub">@{c.username} · {c.sessionCount} session{c.sessionCount!==1?"s":""} · {c.hasProgram?"Program assigned":"No program"}</div></div>
          </div>
          <div className="row">
            <button className="btn btn-outline btn-sm" onClick={()=>setProgC(c)}><IC.Program/> Program</button>
            <button className="link-btn" onClick={()=>setView(c)}>View →</button>
          </div>
        </div>
      ))}
      {bulkOpen&&<BulkAddModal onClose={()=>setBulk(false)} onDone={()=>{setBulk(false);refresh();notify("Clients added!");}}/>}
      {progC&&<ProgramModal client={progC} onClose={()=>setProgC(null)} onSave={()=>{notify(`Program saved for ${progC.name}`);setProgC(null);refresh();}}/>}
    </div>
  );
}

// ─── BULK ADD ─────────────────────────────────────────────────────────────────
function BulkAddModal({ onClose, onDone }) {
  const EMPTY=()=>({name:"",username:"",password:""});
  const [rows,setRows]   = useState([EMPTY(),EMPTY(),EMPTY()]);
  const [results,setRes] = useState(null);
  const updRow=(i,k,v)=>setRows(rs=>rs.map((r,j)=>j!==i?r:{...r,[k]:v}));
  const autoUser=name=>name.trim().toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,12);
  const handleName=(i,v)=>setRows(rs=>rs.map((r,j)=>j!==i?r:{...r,name:v,username:autoUser(v)}));

  const save = () => {
    const valid=rows.filter(r=>r.name.trim()&&r.username.trim()&&r.password.trim());
    if (!valid.length) return;
    const res=[];
    for (const r of valid) {
      const u=r.username.toLowerCase().replace(/[^a-z0-9]/g,"");
      if (!u||u===TRAINER_USER){res.push({name:r.name,ok:false,msg:"Invalid username"});continue;}
      if (sGet(`user:${u}`)){res.push({name:r.name,ok:false,msg:"Username taken"});continue;}
      if (r.password.length<4){res.push({name:r.name,ok:false,msg:"Password too short"});continue;}
      sSet(`user:${u}`,{username:u,name:r.name,password:r.password});
      registerUser(u);
      res.push({name:r.name,ok:true,msg:`@${u}`});
    }
    setRes(res);
    if (res.every(r=>r.ok)) setTimeout(()=>onDone(),1200);
  };

  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-hd"><div className="modal-title">BULK ADD CLIENTS</div><button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button></div>
        <p className="text-grey" style={{marginBottom:16}}>Add all clients at once. Username auto-generates from name — edit if needed. Share each client their username and password.</p>
        {results?(
          <div>
            {results.map((r,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
                <span style={{fontSize:16}}>{r.ok?"✅":"❌"}</span>
                <span style={{fontSize:13,fontWeight:600}}>{r.name}</span>
                <span style={{fontSize:12,color:r.ok?"var(--grey)":"#ff7070"}}>{r.msg}</span>
              </div>
            ))}
            <button className="btn btn-white btn-full" style={{marginTop:16}} onClick={onDone}>Done</button>
          </div>
        ):(
          <>
            <table className="bulk-table">
              <thead><tr><th>Full Name</th><th>Username</th><th>Password</th><th></th></tr></thead>
              <tbody>
                {rows.map((r,i)=>(
                  <tr key={i}>
                    <td><input className="inp" style={{fontSize:12,padding:"6px 8px"}} placeholder="Full name" value={r.name} onChange={e=>handleName(i,e.target.value)}/></td>
                    <td><input className="inp" style={{fontSize:12,padding:"6px 8px"}} placeholder="auto" value={r.username} onChange={e=>updRow(i,"username",e.target.value)}/></td>
                    <td><input className="inp" style={{fontSize:12,padding:"6px 8px"}} placeholder="e.g. kong123" value={r.password} onChange={e=>updRow(i,"password",e.target.value)}/></td>
                    <td><button className="btn btn-ghost btn-sm" style={{color:"#555"}} onClick={()=>setRows(rs=>rs.filter((_,j)=>j!==i))}><IC.Trash/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="btn btn-outline btn-full" style={{marginTop:10,marginBottom:16}} onClick={()=>setRows(rs=>[...rs,EMPTY()])}><IC.Plus/> Add row</button>
            <button className="btn btn-white btn-full" onClick={save}>Create All Accounts</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── PROGRAM MODAL ────────────────────────────────────────────────────────────
function ProgramModal({ client, onClose, onSave }) {
  const existing = sGet(`program:${client.username}`);
  const [name,setName]   = useState(existing?.name||"");
  const [notes,setNotes] = useState(existing?.notes||"");
  const [exs,setExs]     = useState(existing?.exercises||[]);
  const addRow=()=>setExs(e=>[...e,{name:EXERCISES[0],sets:"3",reps:"10",targetKg:"",notes:""}]);
  const updRow=(i,k,v)=>setExs(e=>e.map((r,j)=>j!==i?r:{...r,[k]:v}));
  const save=()=>{
    if (!name.trim()) return;
    sSet(`program:${client.username}`,{name,notes,exercises:exs,assignedAt:new Date().toISOString()});
    onSave();
  };
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-hd"><div className="modal-title">ASSIGN PROGRAM</div><button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button></div>
        <div style={{fontSize:12,color:"var(--grey)",marginBottom:16}}>Client: <strong style={{color:"var(--silver)"}}>{client.name}</strong></div>
        <div className="field"><label className="lbl">Program Name</label><input className="inp" placeholder="e.g. Push Pull Legs Block 1" value={name} onChange={e=>setName(e.target.value)}/></div>
        <div className="field"><label className="lbl">Trainer Notes</label><input className="inp" placeholder="e.g. Focus on form, 2 min rest" value={notes} onChange={e=>setNotes(e.target.value)}/></div>
        <div className="divider"/>
        <div className="sec-lbl">Exercises</div>
        {exs.map((ex,i)=>(
          <div key={i} style={{background:"var(--dark2)",border:"1px solid var(--border)",borderRadius:8,padding:12,marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span className="small-lbl">Exercise {i+1}</span>
              <button className="btn btn-ghost btn-sm" style={{color:"#555"}} onClick={()=>setExs(e=>e.filter((_,j)=>j!==i))}><IC.Trash/></button>
            </div>
            <select className="sel" value={ex.name} onChange={e=>updRow(i,"name",e.target.value)} style={{marginBottom:8}}>{EXERCISES.map(n=><option key={n}>{n}</option>)}</select>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7}}>
              <div><span className="small-lbl">Sets</span><input className="inp" type="number" min="1" placeholder="3" value={ex.sets} onChange={e=>updRow(i,"sets",e.target.value)}/></div>
              <div><span className="small-lbl">Reps</span><input className="inp" type="number" min="1" placeholder="10" value={ex.reps} onChange={e=>updRow(i,"reps",e.target.value)}/></div>
              <div><span className="small-lbl">Target KG</span><input className="inp" type="number" min="0" placeholder="opt." value={ex.targetKg} onChange={e=>updRow(i,"targetKg",e.target.value)}/></div>
            </div>
            <div style={{marginTop:7}}><span className="small-lbl">Notes for client</span><input className="inp" placeholder="e.g. Full ROM, controlled descent" value={ex.notes} onChange={e=>updRow(i,"notes",e.target.value)}/></div>
          </div>
        ))}
        <button className="btn btn-outline btn-full" onClick={addRow} style={{marginBottom:14}}><IC.Plus/> Add Exercise</button>
        <button className="btn btn-white btn-full" onClick={save} disabled={!name.trim()}>Save Program</button>
      </div>
    </div>
  );
}
