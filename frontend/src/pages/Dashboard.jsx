import React, { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { useNavigate } from 'react-router-dom';
import { Plus, Layout } from 'lucide-react';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const { data } = await apiClient.get('/projects/');
      setProjects(data);
    } catch (error) {
      console.error("Erro", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  return (
    <div className="p-8 bg-gray-900 min-h-screen text-white">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Meus Projetos</h2>
        <p className="text-gray-400">Gerencie seus fluxos de trabalho</p>
      </header>

      {loading ? (
        <div className="text-gray-500">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button onClick={() => navigate('/projects/new')} className="group border-2 border-dashed border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-gray-800/50 transition-all h-48">
            <div className="bg-gray-800 p-3 rounded-full mb-3 group-hover:bg-blue-500/10 transition-colors">
                <Plus size={24} />
            </div>
            <span className="font-medium">Novo Projeto</span>
          </button>

          {projects.map((project) => (
            <div key={project.id} onClick={() => navigate(`/projects/${project.id}`)} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all h-48 flex flex-col justify-between cursor-pointer group">
              <div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors truncate">{project.title}</h3>
                    <Layout size={18} className="text-gray-600" />
                </div>
                <p className="text-sm text-gray-400 line-clamp-2">{project.description || "Sem descrição"}</p>
              </div>
              <div className="pt-4 border-t border-gray-700 flex justify-end">
                <span className="text-sm text-blue-400 font-medium group-hover:translate-x-1 transition-transform">Abrir →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}