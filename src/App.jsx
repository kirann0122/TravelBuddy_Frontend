import {Routes,Route} from 'react-router-dom';
import Navbar from './components/Navbar/Navbar.jsx'; import Footer from './components/Footer/Footer.jsx'; import RequireAuth from './components/RequireAuth/RequireAuth.jsx';
import Home from './pages/Home/Home.jsx'; import ExploreTrips from './pages/ExploreTrips/ExploreTrips.jsx'; import TripDetails from './pages/TripDetails/TripDetails.jsx';
import Login from './pages/Login/Login.jsx'; import Register from './pages/Register/Register.jsx'; import CreateTrip from './pages/CreateTrip/CreateTrip.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx'; import Profile from './pages/Profile/Profile.jsx'; import SavedTrips from './pages/SavedTrips/SavedTrips.jsx';
import JoinRequests from './pages/JoinRequests/JoinRequests.jsx'; import Notifications from './pages/Notifications/Notifications.jsx'; import Safety from './pages/Safety/Safety.jsx'; import Admin from './pages/Admin/Admin.jsx';
import HowItWorks from './pages/HowItWorks/HowItWorks.jsx'; import About from './pages/About/About.jsx';

const protect = (el) => <RequireAuth>{el}</RequireAuth>;

function App(){
  return <>
    <Navbar/>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/explore" element={<ExploreTrips/>}/>
      <Route path="/trip/:id" element={<TripDetails/>}/>
      <Route path="/trip/:id/edit" element={protect(<CreateTrip/>)}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/create-trip" element={protect(<CreateTrip/>)}/>
      <Route path="/dashboard" element={protect(<Dashboard/>)}/>
      <Route path="/profile" element={protect(<Profile/>)}/>
      <Route path="/profile/:id" element={<Profile/>}/>
      <Route path="/saved-trips" element={protect(<SavedTrips/>)}/>
      <Route path="/join-requests" element={protect(<JoinRequests/>)}/>
      <Route path="/notifications" element={protect(<Notifications/>)}/>
      <Route path="/safety" element={<Safety/>}/>
      <Route path="/admin" element={protect(<Admin/>)}/>
      <Route path="/how-it-works" element={<HowItWorks/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="*" element={<main className="container page"><h1>Page not found</h1></main>}/>
    </Routes>
    <Footer/>
  </>;
}
export default App;
