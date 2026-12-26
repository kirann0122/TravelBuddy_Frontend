import {useEffect,useState} from 'react'; import {useNavigate} from 'react-router-dom'; import {Bell,CheckCircle2,Info,Megaphone} from 'lucide-react'; import {api} from '../../api/client.js'; import {timeAgo} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './Notifications.css';
const look={REQUEST_ACCEPTED:[<CheckCircle2/>,'success'],JOIN_REQUEST:[<Bell/>,'notice'],REQUEST_DECLINED:[<Info/>,'info'],REQUEST_CANCELLED:[<Info/>,'info'],TRIP_CANCELLED:[<Megaphone/>,'info'],REPORT_UPDATE:[<Info/>,'info'],WELCOME:[<Megaphone/>,'info'],INFO:[<Info/>,'info']};
function Notifications(){
  const[items,setItems]=useState(null);const[error,setError]=useState(null);const nav=useNavigate();
  const refreshBell=()=>window.dispatchEvent(new Event('tb:notifications'));
  useEffect(()=>{api.get('/notifications').then(setItems).catch(setError);},[]);
  const open=async n=>{if(!n.read){try{await api.patch(`/notifications/${n.id}/read`);setItems(l=>l.map(x=>x.id===n.id?{...x,read:true}:x));refreshBell();}catch{/* ignore */}}if(n.link)nav(n.link);};
  const readAll=async()=>{try{await api.post('/notifications/read-all');setItems(l=>l.map(x=>({...x,read:true})));refreshBell();}catch(e){setError(e);}};
  const unread=items?items.filter(n=>!n.read).length:0;
  return <main className="page container"><PageTitle eyebrow="STAY IN THE LOOP" title="Notifications." description="Updates about your trips and travel community."/>
    <ErrorNote error={error}/>{!items&&!error&&<Loading/>}
    {items&&<>{unread>0&&<div className="panel-toolbar"><button className="outline-btn" onClick={readAll}>Mark all as read ({unread})</button></div>}
      <section className="panel notification-list">{items.length===0&&<p className="muted" style={{padding:16}}>You're all caught up.</p>}
        {items.map(n=>{const[icon,cls]=look[n.type]||look.INFO;return <article className={'notification-item'+(n.read?' read':'')} key={n.id} onClick={()=>open(n)}><span className={'notification-icon '+cls}>{icon}</span><div><p>{n.message}</p><small>{timeAgo(n.createdAt)}</small></div>{!n.read&&<i className="unread-dot"/>}</article>;})}</section></>}</main>;
}
export default Notifications;
