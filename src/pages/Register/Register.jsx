import {useState} from 'react'; import {Link,useNavigate} from 'react-router-dom'; import {useAuth} from '../../context/AuthContext.jsx'; import {ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './Register.css';
function Register(){
  const{register}=useAuth();const nav=useNavigate();
  const[f,setF]=useState({fullName:'',email:'',password:'',confirmPassword:'',location:'',interest:''});
  const[error,setError]=useState(null);const[busy,setBusy]=useState(false);
  const change=e=>setF({...f,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();setError(null);
    if(f.password.length<8){setError(new Error('Password must be at least 8 characters'));return;}
    if(f.password!==f.confirmPassword){setError(new Error('Passwords do not match'));return;}
    setBusy(true);
    try{await register({fullName:f.fullName,email:f.email,password:f.password,confirmPassword:f.confirmPassword,location:f.location,interests:f.interest?[f.interest]:[]});nav('/dashboard',{replace:true});}
    catch(err){setError(err);}finally{setBusy(false);}};
  const fields=[['FULL NAME','fullName','text','Your full name'],['EMAIL ADDRESS','email','email','you@example.com'],['PASSWORD','password','password','At least 8 characters'],['CONFIRM PASSWORD','confirmPassword','password','Re-enter password'],['LOCATION','location','text','e.g. Bengaluru, India']];
  return <main className="page container register-page"><div className="register-heading"><span className="eyebrow">JOIN THE COMMUNITY</span><h1>Create your account.</h1><p>Meet your next travel buddy and start exploring.</p></div>
    <form className="register-form" onSubmit={submit}><div className="register-grid">{fields.map(x=><label className="form-field" key={x[1]}><span>{x[0]}</span><input required name={x[1]} type={x[2]} placeholder={x[3]} value={f[x[1]]} onChange={change}/></label>)}
      <label className="form-field"><span>TRAVEL INTERESTS</span><select name="interest" value={f.interest} onChange={change}><option value="">Select your interest</option><option>Nature & hiking</option><option>Food & culture</option><option>Adventure</option><option>Photography</option></select></label></div>
      <ErrorNote error={error}/>
      <button className="primary-btn full" disabled={busy}>{busy?'Creating account…':'Create account →'}</button><p className="register-login">Already have an account? <Link to="/login">Sign in</Link></p></form></main>;
}
export default Register;
