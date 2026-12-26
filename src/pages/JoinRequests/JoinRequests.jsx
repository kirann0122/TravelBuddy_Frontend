import {useEffect,useState} from 'react'; import {Check,X} from 'lucide-react'; import {Link} from 'react-router-dom'; import {api} from '../../api/client.js'; import {statusLabel} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './JoinRequests.css';
const Avatar=({u})=><span className="request-avatar">{u.avatarUrl?<img src={u.avatarUrl} alt=""/>:u.initials}</span>;
function JoinRequests(){
  const[tab,setTab]=useState('incoming');
  const[incoming,setIncoming]=useState(null);const[mine,setMine]=useState(null);const[error,setError]=useState(null);
  const load=()=>{api.get('/join-requests/incoming').then(setIncoming).catch(setError);api.get('/join-requests/mine').then(setMine).catch(setError);};
  useEffect(load,[]);
  const replace=(list,setList,r)=>setList(list.map(x=>x.id===r.id?r:x));
  const update=async(id,status)=>{setError(null);try{replace(incoming,setIncoming,await api.patch(`/join-requests/${id}/status`,{status}));}catch(e){setError(e);}};
  const cancel=async id=>{setError(null);try{replace(mine,setMine,await api.del(`/join-requests/${id}`));}catch(e){setError(e);}};
  if(!incoming||!mine)return <main className="page container"><ErrorNote error={error}/>{!error&&<Loading/>}</main>;
  const list=tab==='incoming'?incoming:mine;
  return <main className="page container"><PageTitle eyebrow="TRAVEL TOGETHER" title="Join requests." description="Review requests from travellers who want to be part of your journey."/>
    <div className="request-tabs"><button className={tab==='incoming'?'selected':''} onClick={()=>setTab('incoming')}>Incoming requests ({incoming.length})</button><button className={tab==='mine'?'selected':''} onClick={()=>setTab('mine')}>My requests ({mine.length})</button></div>
    <ErrorNote error={error}/>
    <section className="panel request-list">{list.length===0&&<p className="muted" style={{padding:16}}>No requests here yet.</p>}
      {list.map(x=>{const person=tab==='incoming'?x.requester:x.host;const st=x.status;return <article className="request-item" key={x.id}><Avatar u={person}/>
        <div className="request-description"><b>{tab==='incoming'?person.fullName:<>Trip host: {person.fullName}</>}</b><small>{tab==='incoming'?'Wants to join: ':'Your request for: '}<Link to={`/trip/${x.trip.id}`}>{x.trip.title}</Link></small>{x.message&&<p>“{x.message}”</p>}</div>
        <span className={'status '+st.toLowerCase()}>{statusLabel(st)}</span>
        <div className="request-buttons">{tab==='incoming'?(st==='PENDING'?<><button className="accept-btn" onClick={()=>update(x.id,'ACCEPTED')}><Check/> Accept</button><button className="decline-btn" onClick={()=>update(x.id,'DECLINED')}><X/> Decline</button></>:st==='CANCELLED'?null:<button className="outline-btn" onClick={()=>update(x.id,'PENDING')}>Reset</button>)
          :(st==='PENDING'||st==='ACCEPTED')&&<button className="outline-btn" onClick={()=>cancel(x.id)}>{st==='ACCEPTED'?'Leave trip':'Cancel request'}</button>}</div></article>;})}</section></main>;
}
export default JoinRequests;
