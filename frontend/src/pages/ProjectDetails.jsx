import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { ArrowLeft, FolderKanban, Plus, ArrowRight, Trash2, Pencil } from 'lucide-react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, type: null, id: null });

  const fetchDetails = async () => {
    try {
      const res = await apiClient.get(`/projects/${id}`);
      setData(res.data);
    } catch (error) {
      console.error("Erro", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDetails(); }, [id]);

  const handleDelete = async () => {
    try {
        if (deleteModal.type === 'PROJECT') {
            await apiClient.delete(`/projects/${id}`);
            navigate('/dashboard');
        } else if (deleteModal.type === 'PHASE') {
            await apiClient.delete(`/phases/${deleteModal.id}`);
            fetchDetails();
        }
    } catch (e) { alert("Erro ao deletar"); }
  };

  if (loading) return <div className="min-h-screen bg-gray-900 p-8 text-white">Carregando...</div>;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <ConfirmDeleteModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ ...deleteModal, open: false })} onConfirm={handleDelete} title={deleteModal.type === 'PROJECT' ? "Excluir Projeto?" : "Excluir Fase?"} message="Esta ação é irreversível." />

      <button onClick={() => navigate('/dashboard')} className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2"/> Voltar para Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
            <div className="bg-gray-800 shadow-lg rounded-lg p-6 border border-gray-700 relative group">
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => navigate(`/projects/${id}/edit`)} className="p-2 bg-gray-700 hover:bg-blue-600 rounded-full text-white transition-colors"><Pencil size={16}/></button>
                    <button onClick={() => setDeleteModal({ open: true, type: 'PROJECT' })} className="p-2 bg-gray-700 hover:bg-red-600 rounded-full text-white transition-colors"><Trash2 size={16}/></button>
                </div>
                <h1 className="text-2xl font-bold text-white mb-1">{data.project.title}</h1>
                <p className="text-sm text-gray-500 mb-6 font-mono">ID: #{data.project.id}</p>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-500 uppercase">Descrição</label>
                        <p className="text-gray-300 mt-1 whitespace-pre-wrap">{data.project.description || "Sem descrição."}</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="lg:col-span-8">
            <div className="bg-gray-800 shadow-lg rounded-lg border border-gray-700 flex flex-col min-h-[500px]">
                <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2"><FolderKanban className="text-blue-500" size={20}/> Fases do Projeto</h3>
                    <button onClick={() => navigate(`/projects/${id}/phases/new`)} className="text-sm bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium flex items-center gap-2 transition-colors"><Plus size={16}/> Nova Fase</button>
                </div>
                <div className="p-6 space-y-3">
                    {data.phases.map(phase => (
                        <div key={phase.id} className="group relative flex items-center justify-between p-4 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-lg cursor-pointer transition-all">
                            <div onClick={() => navigate(`/phases/${phase.id}`)} className="flex-1">
                                <h4 className="text-white font-semibold text-lg">{phase.title}</h4>
                                <p className="text-sm text-gray-400 line-clamp-1">{phase.description}</p>
                            </div>
                            <div className="flex items-center gap-2 pl-4">
                                <button onClick={() => navigate(`/phases/${phase.id}/edit`)} className="p-2 text-gray-400 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"><Pencil size={18}/></button>
                                <button onClick={() => setDeleteModal({ open: true, type: 'PHASE', id: phase.id })} className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={18}/></button>
                                <div onClick={() => navigate(`/phases/${phase.id}`)} className="bg-gray-800 p-2 rounded-full text-gray-400 group-hover:text-blue-400 group-hover:bg-gray-900 transition-colors"><ArrowRight size={20} /></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}