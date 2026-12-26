import {useEffect,useState} from 'react'; import {useNavigate,useParams} from 'react-router-dom'; import {api,tripFormData} from '../../api/client.js'; import {parseBudget,splitTags,CATEGORIES} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './CreateTrip.css';
const empty={title:'',destination:'',start:'',end:'',budget:'',capacity:'4',category:CATEGORIES[0],interests:'',description:''};
/** Used for both /create-trip and /trip/:id/edit */
function CreateTrip(){
  const{id}=useParams();const editing=!!id;
  const[f,setF]=useState(empty);const[image,setImage]=useState(null);const[preview,setPreview]=useState(null);
  const[error,setError]=useState(null);const[busy,setBusy]=useState(false);const[loading,setLoading]=useState(editing);const[status,setStatus]=useState(null);
  const nav=useNavigate();
  const change=e=>setF({...f,[e.target.name]:e.target.value});

  useEffect(()=>{if(!editing)return;
    api.get(`/trips/${id}`).then(t=>{setStatus(t.status);setPreview(t.imageUrl||null);
      setF({title:t.title,destination:t.destination,start:t.startDate,end:t.endDate,budget:t.budgetMin!=null&&t.budgetMin!==t.budgetMax?`${t.budgetMin} - ${t.budgetMax}`:String(t.budgetMax),capacity:String(t.capacity),category:t.category||CATEGORIES[0],interests:(t.interests||[]).join(', '),description:t.description});
    }).catch(setError).finally(()=>setLoading(false));},[id,editing]);

  const pickImage=e=>{const file=e.target.files[0];setImage(file||null);if(file)setPreview(URL.createObjectURL(file));};

  const save=async publish=>{
    setError(null);
    const budget=parseBudget(f.budget);
    if(!budget){setError(new Error('Enter a budget, e.g. 12000 or 8000 - 12000'));return;}
    if(!f.title||!f.destination||!f.start||!f.end||!f.description){setError(new Error('Please fill in all required fields'));return;}
    const data={title:f.title,destination:f.destination,startDate:f.start,endDate:f.end,...budget,capacity:Number(f.capacity),category:f.category,description:f.description,interests:splitTags(f.interests),publish};
    setBusy(true);
    try{
      const saved=editing?await api.upload(`/trips/${id}`,tripFormData(data,image),'PUT'):await api.upload('/trips',tripFormData(data,image));
      nav(`/trip/${saved.id}`);
    }catch(e){setError(e);}finally{setBusy(false);}
  };

  if(loading)return <main className="page container"><Loading/></main>;
  const fields=[['Trip title','title','text','e.g. Weekend in the mountains'],['Destination','destination','text','City, state or country'],['Start date','start','date',''],['End date','end','date',''],['Budget per person','budget','text','e.g. 12000 or 8000 - 12000']];
  return <main className="page container create-page"><PageTitle eyebrow={editing?'UPDATE YOUR PLAN':'BE THE TRIP STARTER'} title={editing?'Edit trip.':'Create a trip.'} description="Share your plan and find travellers who would love to join you."/>
    <form className="create-form" onSubmit={e=>{e.preventDefault();save(editing?status!=='DRAFT':true);}}>
      <div className="form-section-title"><span>01</span><div><h3>Trip basics</h3><p>Give your adventure a name and destination.</p></div></div>
      <div className="create-grid">{fields.map(x=><label className="form-field" key={x[1]}><span>{x[0].toUpperCase()}</span><input required name={x[1]} type={x[2]} placeholder={x[3]} value={f[x[1]]} onChange={change}/></label>)}
        <label className="form-field"><span>TOTAL GROUP CAPACITY</span><select name="capacity" value={f.capacity} onChange={change}>{[2,3,4,5,6,8,10].map(n=><option key={n}>{n}</option>)}</select></label>
        <label className="form-field"><span>CATEGORY</span><select name="category" value={f.category} onChange={change}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="form-field wide"><span>INTERESTS</span><input name="interests" value={f.interests} onChange={change} placeholder="Nature, food, hiking, photography..."/></label>
        <label className="form-field wide"><span>COVER PHOTO</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pickImage}/>{preview&&<img className="image-preview" src={preview} alt="Trip cover preview"/>}</label>
        <label className="form-field wide"><span>TRIP DESCRIPTION</span><textarea required rows="5" name="description" value={f.description} onChange={change} placeholder="Tell travellers what makes this trip special..."/></label></div>
      <ErrorNote error={error}/>
      <div className="create-footer"><span>✓ Drafts are only visible to you.</span><div>
        {(!editing||status==='DRAFT')&&<button type="button" className="outline-btn" disabled={busy} onClick={()=>save(false)}>Save as draft</button>}
        <button className="primary-btn" disabled={busy}>{busy?'Saving…':editing?(status==='DRAFT'?'Publish trip →':'Save changes →'):'Publish trip →'}</button></div></div>
    </form></main>;
}
export default CreateTrip;
