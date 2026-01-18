import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Tracks from './pages/Tracks';
import Forum from './pages/Forum';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';
import TopicDetails from './pages/TopicDetails';

function App() {
  return (
    <div className="app">
      <Header />
      <main className="container" style={{ paddingTop: '2rem' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tracks" element={<Tracks />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/forum/:id" element={<TopicDetails />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
