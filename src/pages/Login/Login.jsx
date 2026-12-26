import {useState} from 'react'; import {Link,useLocation,useNavigate} from 'react-router-dom'; import {useAuth} from '../../context/AuthContext.jsx'; import {ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './Login.css';
function Login(){
  const{login}=useAuth();const nav=useNavigate();const loc=useLocation();
  const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[error,setError]=useState(null);const[busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setError(null);try{await login(email,password);nav(loc.state?.from||'/dashboard',{replace:true});}catch(err){setError(err);}finally{setBusy(false);}};
  return <main className="auth-wrap"><div className="auth-image"><span className="eyebrow light">YOUR NEXT CHAPTER STARTS HERE</span><h1>There are places<br/>you haven't seen<br/><em>and people you<br/>haven't met.</em></h1></div><form className="auth-card" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h2>Sign in to continue</h2><p>Your next adventure is just around the corner.</p>
    <label className="form-field"><span>EMAIL ADDRESS</span><input type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label className="form-field"><span>PASSWORD</span><input type="password" required placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <ErrorNote error={error}/>
    <button className="primary-btn full" disabled={busy}>{busy?'Signing in…':'Sign in →'}</button>
    <div className="auth-switch">New to Travel Buddy Finder? <Link to="/register">Create account</Link></div><Link className="auth-back" to="/">← Back to home</Link></form></main>;
}
export default Login;
