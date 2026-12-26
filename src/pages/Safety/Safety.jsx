import {useEffect,useState} from 'react'; import {useNavigate} from 'react-router-dom'; import {ShieldCheck,CircleHelp,Users,Flag,LockKeyhole} from 'lucide-react'; import {api} from '../../api/client.js'; import {useAuth} from '../../context/AuthContext.jsx'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {ErrorNote,SuccessNote} from '../../components/Feedback/Feedback.jsx'; import './Safety.css';
const cards=[[<ShieldCheck/>,'Community guidelines','Be respectful, communicate clearly and meet in public places when appropriate.','Read guidelines','guidelines'],[<Flag/>,'Report a concern','Tell the moderation team about inappropriate behaviour or suspicious activity.','Submit a report','report'],[<Users/>,'Blocked users','People you block will not be able to interact with you through the platform.','Manage blocked users','blocked'],[<LockKeyhole/>,'Privacy settings','Review the profile information you share with other travellers.','Review privacy','privacy'],[<CircleHelp/>,'Need help?','Find answers to common questions about trips and community safety.','Visit help centre','help']];
const REASONS=['Inappropriate message','Suspicious trip listing','Profile impersonation','Harassment','Spam','Other'];
function Safety(){
  const{user}=useAuth();const nav=useNavigate();
  const[panel,setPanel]=useState(null);const[error,setError]=useState(null);const[ok,setOk]=useState('');
  const[blocked,setBlocked]=useState([]);const[form,setForm]=useState({reason:REASONS[0],description:'',targetUserId:'',targetTripId:''});

  const loadBlocked=()=>api.get('/blocks').then(setBlocked).catch(setError);
  useEffect(()=>{if(panel==='blocked'&&user)loadBlocked();},[panel,user]);// eslint-disable-line

  const open=key=>{setError(null);setOk('');if((key==='report'||key==='blocked')&&!user){nav('/login',{state:{from:'/safety'}});return;}setPanel(panel===key?null:key);};
  const submitReport=async e=>{e.preventDefault();setError(null);setOk('');
    try{await api.post('/reports',{reason:form.reason,description:form.description,targetUserId:form.targetUserId?Number(form.targetUserId):null,targetTripId:form.targetTripId?Number(form.targetTripId):null});setOk('Thank you. Our moderation team will review your report.');setForm({...form,description:'',targetUserId:'',targetTripId:''});}
    catch(err){setError(err);}};
  const unblock=async id=>{try{await api.del(`/blocks/${id}`);loadBlocked();}catch(err){setError(err);}};
  const[blockId,setBlockId]=useState('');
  const block=async e=>{e.preventDefault();try{await api.post(`/blocks/${Number(blockId)}`);setBlockId('');loadBlocked();}catch(err){setError(err);}};

  return <main className="page container"><PageTitle eyebrow="TRAVEL WITH CONFIDENCE" title="Safety & support." description="Your comfort matters. Use these tools to report concerns or manage who can contact you."/>
    <div className="safety-grid">{cards.map(c=><article className="panel" key={c[4]}>{c[0]}<h3>{c[1]}</h3><p>{c[2]}</p><button className="outline-btn" onClick={()=>open(c[4])}>{c[3]}</button></article>)}</div>
    {panel&&<section className="panel safety-detail"><ErrorNote error={error}/><SuccessNote text={ok}/>
      {panel==='guidelines'&&<><h3>Community guidelines</h3><ul><li>Be respectful and honest in your trip plans and messages.</li><li>Meet in public places first and share your itinerary with someone you trust.</li><li>Never send money outside the platform to people you have not met.</li><li>Report anything that makes you uncomfortable.</li></ul></>}
      {panel==='report'&&<form onSubmit={submitReport}><h3>Report a concern</h3><select value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}>{REASONS.map(r=><option key={r}>{r}</option>)}</select><textarea rows="4" maxLength="1500" placeholder="What happened?" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><input type="number" min="1" placeholder="User ID (optional)" value={form.targetUserId} onChange={e=>setForm({...form,targetUserId:e.target.value})}/><input type="number" min="1" placeholder="Trip ID (optional)" value={form.targetTripId} onChange={e=>setForm({...form,targetTripId:e.target.value})}/><button className="primary-btn">Submit report</button></form>}
      {panel==='blocked'&&<><h3>Blocked users</h3>{blocked.length===0&&<p className="muted">You haven't blocked anyone.</p>}{blocked.map(b=><div className="blocked-row" key={b.id}><div>{b.fullName}<small>{b.location}</small></div><button className="outline-btn" onClick={()=>unblock(b.id)}>Unblock</button></div>)}<form onSubmit={block} style={{marginTop:16}}><input type="number" min="1" required placeholder="User ID to block" value={blockId} onChange={e=>setBlockId(e.target.value)}/><button className="outline-btn">Block user</button></form></>}
      {panel==='privacy'&&<><h3>Privacy settings</h3><p>Other travellers see your name, photo, location, bio, interests and rating. Your email address and password are never shown. You can change what you share on your profile page.</p><button className="outline-btn" onClick={()=>nav('/profile')}>Edit my profile</button></>}
      {panel==='help'&&<><h3>Help centre</h3><p><b>How do I join a trip?</b> Open a trip and press “Request to join”; the host will accept or decline.</p><p><b>Can I cancel?</b> Yes, from Join requests → My requests.</p><p><b>Something is wrong?</b> Use “Report a concern”.</p></>}
    </section>}</main>;
}
export default Safety;
