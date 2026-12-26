import {useEffect,useRef,useState} from 'react'; import {useParams} from 'react-router-dom'; import {MapPin,Camera} from 'lucide-react'; import {api} from '../../api/client.js'; import {splitTags} from '../../api/mappers.js'; import {useAuth} from '../../context/AuthContext.jsx'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote,SuccessNote} from '../../components/Feedback/Feedback.jsx'; import './Profile.css';
const pad=n=>String(n).padStart(2,'0');
/** /profile = my profile (editable), /profile/:id = another traveller (read only) */
function Profile(){
  const{id}=useParams();const{user,setUser}=useAuth();
  const own=!id||(user&&String(user.id)===id);
  const[p,setP]=useState(null);const[edit,setEdit]=useState(false);const[form,setForm]=useState({});
  const[error,setError]=useState(null);const[ok,setOk]=useState('');const[busy,setBusy]=useState(false);
  const avatarRef=useRef(),coverRef=useRef();

  useEffect(()=>{setP(null);setEdit(false);api.get(own?'/users/me':`/users/${id}`).then(setP).catch(setError);},[id,own]);
  if(error&&!p)return <main className="page container"><ErrorNote error={error}/></main>;
  if(!p)return <main className="page container"><Loading/></main>;

  const startEdit=()=>{setForm({fullName:p.fullName,location:p.location||'',bio:p.bio||'',interests:(p.interests||[]).join(', ')});setEdit(true);setOk('');};
  const apply=r=>{setP(r);if(own)setUser(r);};
  const save=async e=>{e.preventDefault();setBusy(true);setError(null);
    try{apply(await api.put('/users/me',{fullName:form.fullName,location:form.location,bio:form.bio,interests:splitTags(form.interests)}));setEdit(false);setOk('Profile updated');}
    catch(err){setError(err);}finally{setBusy(false);}};
  const upload=async(kind,file)=>{if(!file)return;setError(null);setOk('');const fd=new FormData();fd.append('file',file);
    try{apply(await api.upload(`/users/me/${kind}`,fd));setOk(kind==='avatar'?'Photo updated':'Cover updated');}catch(err){setError(err);}};

  return <main className="page container profile-page"><PageTitle eyebrow="YOUR TRAVELLER IDENTITY" title={own?'My profile.':`${p.fullName}.`} description="Help other travellers get to know you before you meet."/>
    <section className="profile-card"><div className="profile-cover" style={p.coverUrl?{backgroundImage:`url(${p.coverUrl})`}:undefined}>{own&&<><button onClick={()=>coverRef.current.click()}><Camera size={15}/> Change cover</button><input ref={coverRef} className="hidden-input" type="file" accept="image/*" onChange={e=>upload('cover',e.target.files[0])}/></>}</div>
      <div className="profile-body"><div className="profile-top"><span className="profile-avatar" onClick={()=>own&&avatarRef.current.click()} style={own?{cursor:'pointer'}:undefined} title={own?'Change photo':undefined}>{p.avatarUrl?<img src={p.avatarUrl} alt=""/>:p.initials}</span>
        {own&&<><input ref={avatarRef} className="hidden-input" type="file" accept="image/*" onChange={e=>upload('avatar',e.target.files[0])}/><div className="profile-actions"><button className="outline-btn" onClick={()=>avatarRef.current.click()}>Change photo</button>{!edit&&<button className="outline-btn" onClick={startEdit}>Edit profile</button>}</div></>}</div>
        <ErrorNote error={error}/><SuccessNote text={ok}/>
        {edit?<form className="profile-edit" onSubmit={save}><input required placeholder="Full name" value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})}/><input placeholder="Location" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/><textarea rows="4" maxLength="600" placeholder="Short bio" value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})}/><input placeholder="Interests, separated by commas" value={form.interests} onChange={e=>setForm({...form,interests:e.target.value})}/><div className="profile-actions"><button className="primary-btn" disabled={busy}>Save</button><button type="button" className="outline-btn" onClick={()=>setEdit(false)}>Cancel</button></div></form>
        :<><h2>{p.fullName}</h2>{p.location&&<p className="profile-location"><MapPin size={15}/> {p.location}</p>}<p className="profile-bio">{p.bio||'No bio yet.'}</p><h3>Travel interests</h3><div className="profile-tags">{(p.interests||[]).length?p.interests.map(x=><span key={x}>{x}</span>):<span>None added</span>}</div></>}
        <div className="profile-stats"><div><b>{pad(p.tripsJoined)}</b><small>Trips joined</small></div><div><b>{pad(p.placesExplored)}</b><small>Places explored</small></div><div><b>{p.ratingCount>0?p.rating.toFixed(1):'–'}</b><small>Community rating</small></div></div></div></section></main>;
}
export default Profile;
