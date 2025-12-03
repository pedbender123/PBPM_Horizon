import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProjectDetails from './pages/ProjectDetails';
import PhaseBoard from './pages/PhaseBoard';
import MainLayout from './components/Layout/MainLayout';

// Novas Páginas de Formulário
import ProjectForm from './pages/ProjectForm';
import PhaseForm from './pages/PhaseForm';
import TaskForm from './pages/TaskForm';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Projetos */}
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/:id" element={<ProjectDetails />} />
            <Route path="projects/:id/edit" element={<ProjectForm />} />
            
            {/* Fases */}
            <Route path="projects/:projectId/phases/new" element={<PhaseForm />} />
            <Route path="phases/:id" element={<PhaseBoard />} />
            <Route path="phases/:id/edit" element={<PhaseForm />} />

            {/* Tarefas */}
            <Route path="phases/:phaseId/tasks/new" element={<TaskForm />} />
            <Route path="tasks/:id/edit" element={<TaskForm />} />

          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;