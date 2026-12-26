import {useEffect,useState} from 'react'; import {Link,useNavigate,useParams} from 'react-router-dom'; import {CalendarDays,Clock3,Wallet,Users,MapPin,Star,Heart,ShieldCheck} from 'lucide-react'; import {api} from '../../api/client.js'; import {tripFromApi} from '../../api/mappers.js'; import {useAuth} from '../../context/AuthContext.jsx'; import {Loading,ErrorNote,SuccessNote} from '../../components/Feedback/Feedback.jsx'; import './TripDetails.css';
function TripDetails(){
  const{id}=useParams();
  const{user}=useAuth();
  const nav=useNavigate();
  const[t,setT]=useState(null);
  const[loading,setLoading]=useState(true);
  const[notFound,setNotFound]=useState(false);
  const[message,setMessage]=useState('');
  const[error,setError]=useState(null);
  const[info,setInfo]=useState('');
  const[busy,setBusy]=useState(false);

  const load=()=>api.get(`/trips/${id}`).then(r=>{setT(tripFromApi(r));setNotFound(false);}).catch(()=>setNotFound(true)).finally(()=>setLoading(false));
  useEffect(()=>{setLoading(true);load();},[id,user?.id]);// eslint-disable-line

  if(loading)return <main className="page container"><Loading/></main>;
  if(notFound||!t)return <main className="page container"><h1>Trip not found</h1><Link to="/explore">Back to trips</Link></main>;

  const isHost=user&&user.id===t.hostId;
  const full=t.spotsLeft<=0;
  const pct=Math.min(100,Math.round(t.filledSpots/t.capacity*100));

  const run=async(fn,okText)=>{setBusy(true);setError(null);setInfo('');try{await fn();if(okText)setInfo(okText);await load();}catch(e){setError(e);}finally{setBusy(false);}};
  const join=()=>user?run(()=>api.post(`/trips/${t.id}/join`,{message}),'Request sent! The host will review it.'):nav('/login',{state:{from:`/trip/${t.id}`}});
  const toggleSave=()=>user?run(()=>t.savedByMe?api.del(`/saved-trips/${t.id}`):api.post(`/saved-trips/${t.id}`)):nav('/login',{state:{from:`/trip/${t.id}`}});
  const setStatus=(status)=>run(()=>api.patch(`/trips/${t.id}/status`,{status}));
  const remove=async()=>{if(!window.confirm('Delete this trip permanently?'))return;try{await api.del(`/trips/${t.id}`);nav('/dashboard');}catch(e){setError(e);}};

  let joinArea;
  if(isHost)joinArea=<div className="manage-row"><Link to="/join-requests" className="primary-btn full">View join requests →</Link></div>;
  else if(t.myRequestStatus==='PENDING')joinArea=<button className="outline-btn full" disabled>Request sent – waiting for host</button>;
  else if(t.myRequestStatus==='ACCEPTED')joinArea=<button className="outline-btn full" disabled>✓ You're part of this trip</button>;
  else if(t.myRequestStatus==='DECLINED')joinArea=<button className="outline-btn full" disabled>Request declined</button>;
  else if(full)joinArea=<button className="outline-btn full" disabled>Trip is full</button>;
  else joinArea=<>{user&&<textarea rows="3" maxLength="500" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Say hello to the host (optional)"/>}<button className="primary-btn full" onClick={join} disabled={busy}>{user?'Request to join →':'Sign in to request to join →'}</button></>;

  return <main className="page container"><Link className="back-link" to="/explore">← Back to trips</Link>
    <div className="detail-hero" style={{backgroundImage:`linear-gradient(90deg,#0a1c2baa,#0a1c2b11),url(${t.image})`}}><span className="trip-badge">{t.tag}{t.status!=='PUBLISHED'?` · ${t.status}`:''}</span><h1>{t.title}</h1><p><MapPin/>{t.place}</p></div>
    <div className="detail-layout"><section><span className="eyebrow">THE EXPERIENCE</span><h2>Make this journey yours.</h2><p className="muted">{t.description}</p>
      <div className="detail-facts">{[[<CalendarDays/>,'TRAVEL DATES',t.date],[<Clock3/>,'DURATION',t.days],[<Wallet/>,'ESTIMATED BUDGET',t.budget],[<Users/>,'GROUP SIZE',t.people+' travellers']].map((f,i)=><div className="fact" key={i}>{f[0]}<small>{f[1]}</small><b>{f[2]}</b></div>)}</div>
      {t.interests.length>0&&<><h3>What we're into</h3><div className="chip-row">{t.interests.map(x=><span className="chip active" key={x}>{x}</span>)}</div></>}
      <div className="host-card"><span className="host-avatar large">{t.hostAvatarUrl?<img src={t.hostAvatarUrl} alt=""/>:t.avatar}</span><div><small>YOUR TRIP HOST</small><b>{t.host}</b><span className="host-rating"><Star size={13} fill="currentColor"/> {t.rating} · Community rating</span></div><Link to={isHost?'/profile':`/profile/${t.hostId}`} className="outline-btn">View profile</Link></div>
      {isHost&&<div className="manage-row"><Link className="outline-btn" to={`/trip/${t.id}/edit`}>Edit trip</Link>{t.status==='DRAFT'&&<button className="primary-btn" disabled={busy} onClick={()=>setStatus('PUBLISHED')}>Publish</button>}{t.status==='PUBLISHED'&&<button className="outline-btn" disabled={busy} onClick={()=>setStatus('CANCELLED')}>Cancel trip</button>}<button className="btn-danger" onClick={remove}>Delete</button></div>}
    </section>
    <aside className="join-card"><span className="eyebrow">COME ALONG</span><h2>{t.budget}</h2><p>Estimated per-person budget</p><div className="join-progress"><span style={{width:pct+'%'}}/></div><small>{t.people} spots filled</small>
      <ErrorNote error={error}/><SuccessNote text={info}/>
      {joinArea}
      {!isHost&&<button className="outline-btn full" onClick={toggleSave} disabled={busy}><Heart fill={t.savedByMe?'currentColor':'none'}/> {t.savedByMe?'Saved':'Save trip'}</button>}
      <p className="safe-note"><ShieldCheck/> Connect safely. Your request is shared with the trip host.</p></aside></div></main>;
}
export default TripDetails;
