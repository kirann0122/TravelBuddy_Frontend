import {useEffect,useState} from 'react'; import {Link,NavLink,useNavigate} from 'react-router-dom'; import {Compass,Menu,X,Bell,LogOut} from 'lucide-react'; import {api} from '../../api/client.js'; import {useAuth} from '../../context/AuthContext.jsx'; import './Navbar.css';
function Navbar(){
  const[open,setOpen]=useState(false);
  const[unread,setUnread]=useState(0);
  const {user,logout}=useAuth();
  const nav=useNavigate();
  const close=()=>setOpen(false);

  // number on the bell icon - refreshed every minute and whenever the app asks for it
  useEffect(()=>{
    if(!user){setUnread(0);return;}
    const load=()=>api.get('/notifications/unread-count').then(r=>setUnread(r.count)).catch(()=>{});
    load();
    const timer=setInterval(load,60000);
    window.addEventListener('tb:notifications',load);
    return()=>{clearInterval(timer);window.removeEventListener('tb:notifications',load);};
  },[user]);

  const signOut=()=>{logout();close();nav('/');};
  const accountLinks=[['Dashboard','/dashboard'],['My profile','/profile'],['Saved trips','/saved-trips'],['Join requests','/join-requests'],['Notifications','/notifications'],['Create a trip','/create-trip']];

  return <header className="site-header">
    <Link to="/" className="brand" onClick={close}><span className="brand-mark"><Compass/></span><span>travel<span className="brand-accent">buddy</span><small>FIND YOUR PEOPLE. FIND YOUR JOURNEY.</small></span></Link>
    <nav className={open?'main-nav show':'main-nav'}>
      <NavLink to="/" end onClick={close}>Home</NavLink>
      <NavLink to="/explore" onClick={close}>Explore trips</NavLink>
      <NavLink to="/how-it-works" onClick={close}>How it works</NavLink>
      <NavLink to="/about" onClick={close}>About us</NavLink>
      <div className="mobile-links">
        {user?<>
          {accountLinks.map(x=><Link key={x[1]} to={x[1]} onClick={close}>{x[0]}</Link>)}
          <a href="#signout" onClick={e=>{e.preventDefault();signOut();}}>Sign out</a>
        </>:<>
          <Link to="/login" onClick={close}>Sign in</Link>
          <Link to="/register" onClick={close}>Join for free</Link>
        </>}
      </div>
    </nav>
    <div className="header-actions">
      {user?<>
        <Link to="/notifications" className="bell-link" title="Notifications"><Bell/>{unread>0&&<b>{unread>9?'9+':unread}</b>}</Link>
        <Link to="/dashboard" className="nav-user"><span className="nav-avatar">{user.avatarUrl?<img src={user.avatarUrl} alt=""/>:user.initials}</span>{user.fullName.split(' ')[0]}</Link>
        <Link to="/create-trip" className="btn-primary">Create a trip ↗</Link>
        <button className="btn-outline" onClick={signOut} title="Sign out" style={{display:'inline-flex',alignItems:'center',gap:6}}><LogOut size={14}/> Sign out</button>
      </>:<>
        <Link to="/login" className="btn-outline">Sign in</Link>
        <Link to="/register" className="btn-primary">Join for free ↗</Link>
      </>}
    </div>
    <button className="menu-toggle" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </header>;
}
export default Navbar;
