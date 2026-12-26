import {useEffect,useState} from 'react'; import {ShieldCheck,Users,Flag,CheckCircle2} from 'lucide-react'; import {api,qs} from '../../api/client.js'; import {statusLabel,timeAgo} from '../../api/mappers.js'; import {useAuth} from '../../context/AuthContext.jsx'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './Admin.css';
const pad=n=>String(n).padStart(2,'0');
const STATUSES=['OPEN','UNDER_REVIEW','RESOLVED','DISMISSED'];
function Admin(){
  const{isAdmin}=useAuth();
  const[stats,setStats]=useState(null);const[reports,setReports]=useState([]);const[users,setUsers]=useState([]);const[q,setQ]=useState('');const[error,setError]=useState(null);
  const loadAll=()=>{api.get('/admin/stats').then(setStats).catch(setError);api.get('/admin/reports').then(r=>setReports(r.content)).catch(setError);};
  const loadUsers=()=>api.get('/admin/users'+qs({q,size:20})).then(r=>setUsers(r.content)).catch(setError);
  useEffect(()=>{if(isAdmin){loadAll();}},[isAdmin]);// eslint-disable-line
  useEffect(()=>{if(!isAdmin)return;const t=setTimeout(loadUsers,300);return()=>clearTimeout(t);},[q,isAdmin]);// eslint-disable-line

  if(!isAdmin)return <main className="page container"><h1>Admins only</h1><p className="muted">Sign in with an administrator account to open this page.</p></main>;
  const setStatus=async(r,status)=>{const note=status==='RESOLVED'||status==='DISMISSED'?window.prompt('Note for the reporter (optional)',r.adminNote||''):r.adminNote;
    try{await api.patch(`/admin/reports/${r.id}`,{status,adminNote:note||''});loadAll();}catch(e){setError(e);}};
  const toggleUser=async u=>{try{await api.patch(`/admin/users/${u.id}/enabled`,{enabled:!u.enabled});loadUsers();}catch(e){setError(e);}};
  const needReview=stats?stats.openReports+stats.pendingReview:0;
  return <main className="page container"><PageTitle eyebrow="ADMINISTRATION" title="Moderation overview." description="Review reports and manage travellers."/>
    <ErrorNote error={error}/>{!stats&&!error&&<Loading/>}
    {stats&&<div className="admin-stats">{[[<Users/>,stats.totalUsers,'Total users'],[<Flag/>,pad(stats.openReports),'Open reports'],[<CheckCircle2/>,pad(stats.reviewedReports),'Reviewed'],[<ShieldCheck/>,pad(stats.pendingReview),'Pending review']].map((x,i)=><div className="admin-stat" key={i}><span>{x[0]}</span><b>{x[1]}</b><small>{x[2]}</small></div>)}</div>}
    <section className="panel"><div className="panel-head"><h3>Report queue</h3><span className="status pending">{needReview} need review</span></div>
      {reports.length===0&&<p className="muted">No reports.</p>}
      {reports.map(r=><article className="report-row" key={r.id}><div><b>{r.reason}</b><small>By {r.reporterName} · {timeAgo(r.createdAt)}{r.targetUserName?` · user: ${r.targetUserName} (#${r.targetUserId})`:''}{r.targetTripTitle?` · trip: ${r.targetTripTitle} (#${r.targetTripId})`:''}</small>{r.description&&<small>{r.description}</small>}</div><span className={'status '+r.status.toLowerCase()}>{statusLabel(r.status)}</span><div className="report-actions"><select value={r.status} onChange={e=>setStatus(r,e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></div></article>)}</section>
    <section className="panel" style={{marginTop:20}}><div className="panel-head"><h3>Travellers</h3><input placeholder="Search name or email" value={q} onChange={e=>setQ(e.target.value)} style={{height:34,border:'1px solid #e1e5ee',borderRadius:8,padding:'0 10px'}}/></div>
      {users.map(u=><div className="admin-user-row" key={u.id}><div>{u.fullName} <small>#{u.id} · {u.email} · {u.role}</small></div>{u.role==='USER'&&<button className={u.enabled?'btn-danger':'outline-btn'} onClick={()=>toggleUser(u)}>{u.enabled?'Suspend':'Re-activate'}</button>}</div>)}</section></main>;
}
export default Admin;
