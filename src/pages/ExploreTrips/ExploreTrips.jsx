import {useEffect,useState} from 'react'; import {useSearchParams} from 'react-router-dom'; import {Search,SlidersHorizontal} from 'lucide-react'; import {api,qs} from '../../api/client.js'; import {tripFromApi,BUDGET_OPTIONS,CATEGORIES} from '../../api/mappers.js'; import PageTitle from '../../components/PageTitle/PageTitle.jsx'; import TripCard from '../../components/TripCard/TripCard.jsx'; import {Loading,ErrorNote} from '../../components/Feedback/Feedback.jsx'; import './ExploreTrips.css';
function ExploreTrips(){
  const[p]=useSearchParams();
  const[q,setQ]=useState(p.get('destination')||'');
  const[c,setC]=useState('All');
  const[sort,setSort]=useState('recommended');
  const[budget,setBudget]=useState(p.get('budget')||'Any budget');
  const[date,setDate]=useState(p.get('date')||'');
  const[showFilters,setShowFilters]=useState(!!(p.get('budget')||p.get('date')));
  const[list,setList]=useState([]);
  const[total,setTotal]=useState(0);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState(null);
  const cats=['All',...CATEGORIES];

  // re-query the backend (debounced) whenever a filter changes
  useEffect(()=>{
    setLoading(true);
    const budgetParams=(BUDGET_OPTIONS.find(o=>o.label===budget)||BUDGET_OPTIONS[0]).params;
    const t=setTimeout(()=>{
      api.get('/trips'+qs({q,category:c==='All'?'':c,sort,startFrom:date,size:60,...budgetParams}))
        .then(r=>{setList(r.content.map(tripFromApi));setTotal(r.totalElements);setError(null);})
        .catch(setError).finally(()=>setLoading(false));
    },300);
    return()=>clearTimeout(t);
  },[q,c,sort,budget,date]);

  return <main className="page container"><PageTitle eyebrow="THE WORLD IS WAITING" title="Find your next adventure." description="Explore trips created by travellers like you. Your next travel buddy might be one click away."/>
    <div className="explore-tools"><label className="explore-search"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search destination, trip or experience"/></label><button className="filter-button" onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal/> Filters</button></div>
    {showFilters&&<div className="filter-panel"><label>BUDGET<select value={budget} onChange={e=>setBudget(e.target.value)}>{BUDGET_OPTIONS.map(o=><option key={o.label}>{o.label}</option>)}</select></label><label>STARTING FROM<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><button className="outline-btn" onClick={()=>{setBudget('Any budget');setDate('');setC('All');setQ('');}}>Clear filters</button></div>}
    <div className="chip-row">{cats.map(x=><button className={c===x?'chip active':'chip'} key={x} onClick={()=>setC(x)}>{x}</button>)}</div>
    <div className="results-line"><b>{total} trips</b><span>Sort by: <select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Newest</option><option value="startingSoon">Starting soon</option><option value="budgetLow">Budget: low to high</option><option value="budgetHigh">Budget: high to low</option></select></span></div>
    <ErrorNote error={error}/>
    {loading&&!list.length?<Loading/>:list.length?<div className="trip-grid">{list.map(t=><TripCard key={t.id} trip={t}/>)}</div>:!error&&<div className="empty-state"><h3>No trips found</h3><p>Try another destination or clear your filters.</p></div>}
  </main>;
}
export default ExploreTrips;
