import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { TaskCard } from '../components/TaskCard';
import { ArrowLeft, Plus } from 'lucide-react';

export default function ProjectBoard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carrega o projeto e suas tarefas
  const fetchBoard = async () => {
    try {
      const res = await apiClient.get(`/projects/${id}/board`);
      setData(res.data);
    } catch (error) {
      if (error.response?.status === 404) navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBoard(); }, [id]);

  const handleCreateTask = async (phaseId) => {
    const title = prompt("Nova Tarefa:");
    if (!title) return;
    await apiClient.post('/tasks/', { title, description: '...', status: 'PENDING', phase_id: phaseId });
    fetchBoard();
  };

  const handleMoveTask = async (taskId, newStatus) => {
    // Atualiza localmente para ser rápido (otimista)
    const oldData = { ...data };
    try {
        await apiClient.patch(`/tasks/${taskId}/status`, null, { params: { status: newStatus } });
        fetchBoard();
    } catch (e) {
        setData(oldData); // Reverte se der erro
        alert("Erro ao mover tarefa");
    }
  };

  if (loading) return <div className="p-8 text-white">Carregando Board...</div>;
  if (!data) return null;

  return (
    <div className="h-full flex flex-col bg-gray-900 text-white">
      {/* Header do Projeto */}
      <header className="px-6 py-4 border-b border-gray-800 flex items-center gap-4 bg-gray-900">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-800 rounded-full text-gray-400">
            <ArrowLeft size={20} />
        </button>
        <div>
            <h1 className="text-xl font-bold">{data.project.title}</h1>
            <p className="text-xs text-gray-500">{data.project.description || "Sem descrição"}</p>
        </div>
      </header>

      {/* Colunas do Kanban */}
      <main className="flex-1 overflow-x-auto p-6 flex gap-6">
        {data.phases.map(phase => (
            <div key={phase.id} className="w-80 flex-shrink-0 flex flex-col bg-gray-800 rounded-xl border border-gray-700 h-fit max-h-full">
                {/* Título da Coluna */}
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-200">{phase.title}</h3>
                    <span className="bg-gray-700 text-gray-400 text-xs px-2 py-1 rounded-full">{phase.tasks.length}</span>
                </div>

                {/* Lista de Cards */}
                <div className="p-3 space-y-3 overflow-y-auto min-h-[50px]">
                    {phase.tasks.map(task => (
                        <TaskCard key={task.id} task={task} onStatusChange={handleMoveTask} />
                    ))}
                </div>

                {/* Botão Adicionar */}
                <button 
                    onClick={() => handleCreateTask(phase.id)}
                    className="m-3 py-2 flex items-center justify-center gap-2 text-sm text-gray-400 hover:bg-gray-700 hover:text-blue-400 rounded-lg border border-dashed border-gray-600 transition-all"
                >
                    <Plus size={16}/> Adicionar Tarefa
                </button>
            </div>
        ))}
      </main>
    </div>
  );
}