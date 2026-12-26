import {useEffect,useState} from 'react'; import {api} from '../../api/client.js'; import {tripFromApi} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import TripCard from '../../components/TripCard/TripCard.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './SavedTrips.css';
function SavedTrips(){
  const[trips,setTrips]=useState(null);const[error,setError]=useState(null);
  useEffect(()=>{api.get('/saved-trips').then(r=>setTrips(r.map(tripFromApi))).catch(setError);},[]);
  const removed=(id,saved)=>{if(!saved)setTrips(t=>t.filter(x=>x.id!==id));};
  return <main className="page container"><PageTitle eyebrow="YOUR SHORTLIST" title="Saved trips." description="Keep the journeys you love close by."/>
    <ErrorNote error={error}/>{!trips&&!error&&<Loading/>}
    {trips&&(trips.length?<div className="trip-grid">{trips.map(t=><TripCard key={t.id} trip={t} onSavedChange={removed}/>)}</div>:<div className="empty-state"><h3>No saved trips yet</h3><p>Tap the heart on a trip to keep it here.</p></div>)}</main>;
}
export default SavedTrips;
