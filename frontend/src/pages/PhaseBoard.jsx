import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { TaskCard } from '../components/TaskCard';
import { ArrowLeft, Plus, ListTodo, Trash2, Pencil } from 'lucide-react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';

export default function PhaseBoard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });

  const fetchPhase = async () => {
    try {
      const res = await apiClient.get(`/phases/${id}`);
      setData(res.data);
    } catch (error) {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPhase(); }, [id]);

  const handleDeleteTask = async () => {
    try {
        await apiClient.delete(`/tasks/${deleteModal.id}`);
        fetchPhase();
        setDeleteModal({ open: false, id: null });
    } catch (e) { alert("Erro ao deletar"); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await apiClient.patch(`/tasks/${taskId}/status`, null, { params: { status: newStatus } });
    fetchPhase();
  };

  if (loading) return <div className="min-h-screen bg-gray-900 text-white p-8">Carregando...</div>;
  if (!data) return null;

  const pendingTasks = data.tasks.filter(t => t.status === 'PENDING');
  const runningTasks = data.tasks.filter(t => t.status === 'RUNNING');
  const doneTasks = data.tasks.filter(t => t.status === 'DONE');

  const Column = ({ title, tasks, color }) => (
    <div className="flex-1 min-w-[320px] bg-gray-800 rounded-xl border border-gray-700 flex flex-col h-full">
        <div className={`p-4 border-b border-gray-700 font-bold ${color} flex justify-between`}>
            {title} <span className="bg-gray-900 px-2 rounded text-xs py-1 text-white">{tasks.length}</span>
        </div>
        <div className="p-3 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
            {tasks.map(task => (
                <div key={task.id} className="group relative">
                    <TaskCard task={task} onStatusChange={handleStatusChange} />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800/80 rounded p-1">
                        <button onClick={() => navigate(`/tasks/${task.id}/edit`)} className="text-gray-400 hover:text-blue-400"><Pencil size={14}/></button>
                        <button onClick={() => setDeleteModal({ open: true, id: task.id })} className="text-gray-400 hover:text-red-500"><Trash2 size={14}/></button>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <ConfirmDeleteModal isOpen={deleteModal.open} onClose={() => setDeleteModal({ ...deleteModal, open: false })} onConfirm={handleDeleteTask} title="Excluir Tarefa?" message="Tem certeza?" />

      <header className="px-6 py-4 border-b border-gray-800 bg-gray-900 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800 rounded-full text-gray-400"><ArrowLeft size={20} /></button>
            <h1 className="text-xl font-bold flex items-center gap-2"><ListTodo className="text-blue-500"/> {data.phase.title}</h1>
        </div>
        <button onClick={() => navigate(`/phases/${id}/tasks/new`)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"><Plus size={18}/> Nova Tarefa</button>
      </header>

      <main className="flex-1 overflow-x-auto p-6 flex gap-6 min-h-0">
         <Column title="A Fazer" tasks={pendingTasks} color="text-gray-300" />
         <Column title="Em Execução" tasks={runningTasks} color="text-blue-400" />
         <Column title="Concluído" tasks={doneTasks} color="text-green-400" />
      </main>
    </div>
  );
}