import {useState} from 'react'; import {Link,useNavigate} from 'react-router-dom'; import {MapPin,CalendarDays,Users,Heart,Star,ArrowUpRight} from 'lucide-react'; import {api} from '../../api/client.js'; import {useAuth} from '../../context/AuthContext.jsx'; import './TripCard.css';
/** onSavedChange(tripId, saved) lets a parent page react to the heart button (e.g. the Saved trips page). */
function TripCard({trip,onSavedChange}){
  const {user}=useAuth();
  const nav=useNavigate();
  const[saved,setSaved]=useState(!!trip.savedByMe);
  const[busy,setBusy]=useState(false);

  const toggleSave=async()=>{
    if(!user){nav('/login',{state:{from:'/explore'}});return;}
    if(busy)return;
    setBusy(true);
    try{
      if(saved){await api.del(`/saved-trips/${trip.id}`);}else{await api.post(`/saved-trips/${trip.id}`);}
      setSaved(!saved);
      onSavedChange&&onSavedChange(trip.id,!saved);
    }catch(e){alert(e.message);}
    finally{setBusy(false);}
  };

  return <article className="trip-card"><div className="trip-card-image" style={{backgroundImage:`url(${trip.image})`}}><span className="trip-badge">{trip.tag}</span><button className={saved?'trip-save saved':'trip-save'} title={saved?'Remove from saved':'Save trip'} onClick={toggleSave}><Heart size={18}/></button></div><div className="trip-card-content"><div className="trip-place"><MapPin size={14}/>{trip.place}</div><h3>{trip.title}</h3><div className="trip-meta"><span><CalendarDays/>{trip.date}</span><span><Users/>{trip.people} spots</span></div><div className="trip-card-bottom"><div><small>ESTIMATED BUDGET</small><b>{trip.budget}</b></div><Link to={`/trip/${trip.id}`} className="trip-arrow"><ArrowUpRight/></Link></div><div className="trip-host"><span className="host-avatar">{trip.hostAvatarUrl?<img src={trip.hostAvatarUrl} alt=""/>:trip.avatar}</span><span>Hosted by <b>{trip.host}</b></span><span className="rating"><Star size={13} fill="currentColor"/>{trip.rating}</span></div></div></article>;
}
export default TripCard;
