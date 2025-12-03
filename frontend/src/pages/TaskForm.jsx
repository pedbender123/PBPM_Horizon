import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { ArrowLeft, Save } from 'lucide-react';

export default function TaskForm() {
  const { phaseId, id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm();
  const isEditing = !!id;

  useEffect(() => {
    // Infelizmente o endpoint de tarefa específica não foi criado no main.py anterior, 
    // mas podemos usar a lista da fase ou assumir que você vai criar um endpoint GET /tasks/{id}
    // Como o seu backend atual tem GET /phases/{id} que traz as tarefas, vamos focar na criação primeiro
    // Para edição funcionar perfeito, adicione: @app.get("/tasks/{task_id}") no backend.
    if (isEditing) {
        // Simulação: Num app real você buscaria os dados da tarefa aqui
        // await apiClient.get(`/tasks/${id}`)...
    }
  }, [id, isEditing, setValue]);

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await apiClient.put(`/tasks/${id}`, data);
      } else {
        await apiClient.post('/tasks/', { ...data, status: 'PENDING', phase_id: phaseId });
      }
      navigate(-1);
    } catch (error) {
      alert("Erro ao salvar tarefa.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 flex justify-center">
      <div className="w-full max-w-3xl">
        <div className="flex items-center mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 mr-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold">{isEditing ? 'Editar Tarefa' : 'Nova Tarefa'}</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-2xl space-y-8">
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2">Título da Tarefa</label>
            <input 
              {...register("title", { required: true })}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-white text-xl focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600"
              placeholder="O que precisa ser feito?"
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2">Detalhes Técnicos</label>
            <textarea 
              {...register("description")}
              rows={15}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-gray-300 text-lg focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600 resize-y font-mono"
              placeholder="Descreva os passos técnicos, JSONs esperados, regras de negócio..."
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-700">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg mr-4 text-lg">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-lg shadow-lg flex items-center gap-2">
              <Save size={20} /> Salvar Tarefa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}