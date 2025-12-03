import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { ArrowLeft, Save } from 'lucide-react';

export default function PhaseForm() {
  const { projectId, id } = useParams(); // id existe se for edição
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm();
  const isEditing = !!id;

  useEffect(() => {
    if (isEditing) {
      apiClient.get(`/phases/${id}`).then(res => {
        setValue('title', res.data.phase.title);
        setValue('description', res.data.phase.description);
      });
    }
  }, [id, isEditing, setValue]);

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await apiClient.put(`/phases/${id}`, data);
      } else {
        await apiClient.post(`/projects/${projectId}/phases`, data);
      }
      navigate(-1); // Volta para a tela anterior
    } catch (error) {
      alert("Erro ao salvar fase.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 flex justify-center">
      <div className="w-full max-w-3xl">
        <div className="flex items-center mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 mr-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold">{isEditing ? 'Editar Fase' : 'Nova Fase de Desenvolvimento'}</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-2xl space-y-8">
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2">Nome da Fase</label>
            <input 
              {...register("title", { required: true })}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-white text-xl focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600"
              placeholder="Ex: MVP, Sprint 1, Testes..."
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2">Objetivos da Fase</label>
            <textarea 
              {...register("description")}
              rows={10}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-gray-300 text-lg focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600 resize-y"
              placeholder="Liste as entregas esperadas e o objetivo principal desta fase..."
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-700">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg mr-4 text-lg">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-lg shadow-lg flex items-center gap-2">
              <Save size={20} /> Salvar Fase
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}