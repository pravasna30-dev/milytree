import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TreeView from './pages/TreeView';
import PersonDetail from './pages/PersonDetail';
import PersonForm from './pages/PersonForm';
import MapView from './pages/MapView';
import PeoplePage from './pages/PeoplePage';
import PathFinder from './pages/PathFinder';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tree" element={<TreeView />} />
        <Route path="/tree/:personId" element={<TreeView />} />
        <Route path="/person/:id" element={<PersonDetail />} />
        <Route path="/person/new" element={<PersonForm />} />
        <Route path="/person/:id/edit" element={<PersonForm />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/path" element={<PathFinder />} />
      </Route>
    </Routes>
  );
}
