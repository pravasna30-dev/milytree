import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import TreeView from './pages/TreeView';
import PersonDetail from './pages/PersonDetail';
import PersonForm from './pages/PersonForm';
import MapView from './pages/MapView';
import PeoplePage from './pages/PeoplePage';
import PathFinder from './pages/PathFinder';
import Login from './pages/Login';
import AdminPanel from './pages/AdminPanel';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/tree" element={<TreeView />} />
        <Route path="/tree/:personId" element={<TreeView />} />
        <Route path="/person/:id" element={<PersonDetail />} />
        <Route
          path="/person/new"
          element={
            <ProtectedRoute requireRole="write">
              <PersonForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/person/:id/edit"
          element={
            <ProtectedRoute requireRole="write">
              <PersonForm />
            </ProtectedRoute>
          }
        />
        <Route path="/map" element={<MapView />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/path" element={<PathFinder />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminPanel />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
