import {useEffect,useState} from 'react'; import {Link} from 'react-router-dom'; import {Map,Bookmark,Clock3,Bell,Plus,Compass,UserRound,Send,ArrowUpRight} from 'lucide-react'; import {api} from '../../api/client.js'; import {tripFromApi,timeAgo,statusLabel} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './Dashboard.css';
const pad=n=>String(n).padStart(2,'0');
function Dashboard(){
  const[d,setD]=useState(null);const[mine,setMine]=useState([]);const[error,setError]=useState(null);
  useEffect(()=>{api.get('/dashboard').then(setD).catch(setError);api.get('/trips/mine').then(r=>setMine(r.map(tripFromApi))).catch(()=>{});},[]);
  if(error)return <main className="page container"><ErrorNote error={error}/></main>;
  if(!d)return <main className="page container"><Loading/></main>;
  const up=d.upcomingTrip?{...tripFromApi(d.upcomingTrip.trip),role:d.upcomingTrip.role}:null;
  const stats=[[<Map/>,pad(d.myTrips),'My trips'],[<Bookmark/>,pad(d.savedTrips),'Saved trips'],[<Clock3/>,pad(d.pendingRequests),'Pending requests'],[<Bell/>,pad(d.unreadNotifications),'New updates']];
  return <main className="page container"><PageTitle eyebrow="YOUR TRAVEL SPACE" title={`Welcome back, ${d.fullName.split(' ')[0]}.`} description="Keep track of your trips, requests and upcoming adventures."/>
    <div className="dash-stats">{stats.map((x,i)=><div className="stat-card" key={i}><span>{x[0]}</span><b>{x[1]}</b><small>{x[2]}</small></div>)}</div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-head"><h3>Quick actions</h3></div><div className="quick-grid">{[[<Plus/>,'Create a trip','/create-trip'],[<Compass/>,'Explore trips','/explore'],[<UserRound/>,'Edit profile','/profile'],[<Send/>,'Join requests','/join-requests']].map((x,i)=><Link className="quick-action" to={x[2]} key={i}><span>{x[0]}</span><b>{x[1]}</b><small>Open section</small><ArrowUpRight/></Link>)}</div></section>
      <section className="panel"><div className="panel-head"><h3>Recent activity</h3><Link className="text-link" to="/notifications">View all</Link></div>{d.recentActivity.length===0&&<p className="muted">Nothing new yet.</p>}{d.recentActivity.map(n=><div className="activity-row" key={n.id}><span className="activity-icon"><Bell/></span><p>{n.message}<small>{timeAgo(n.createdAt)}</small></p></div>)}</section></div>
    <section className="panel"><div className="panel-head"><h3>Upcoming trip</h3><Link className="text-link" to="/explore">Explore more</Link></div>
      {up?<div className="upcoming-trip"><img src={up.image} alt={up.place}/><div><b>{up.title}</b><small>{up.place} · {up.date}</small><span className="status accepted">{up.role==='HOST'?'Hosting':'Confirmed'}</span></div><Link to={`/trip/${up.id}`} className="trip-arrow">↗</Link></div>:<p className="muted">No upcoming trips. <Link className="text-link" to="/explore">Find one</Link></p>}</section>
    <section className="panel" style={{marginTop:20}}><div className="panel-head"><h3>Trips I host</h3><Link className="text-link" to="/create-trip">+ New trip</Link></div>
      {mine.length===0&&<p className="muted">You haven't created a trip yet.</p>}
      {mine.map(t=><div className="my-trip-row" key={t.id}><div><b>{t.title}</b><small>{t.place} · {t.date} · {t.people} spots</small></div><div style={{display:'flex',gap:8,alignItems:'center'}}><span className={'status '+t.status.toLowerCase()}>{statusLabel(t.status)}</span><Link className="outline-btn" to={`/trip/${t.id}`}>Open</Link><Link className="outline-btn" to={`/trip/${t.id}/edit`}>Edit</Link></div></div>)}</section></main>;
}
export default Dashboard;
