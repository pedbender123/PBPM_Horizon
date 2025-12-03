import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { ArrowLeft, Save } from 'lucide-react';

export default function ProjectForm() {
  const { id } = useParams(); // Se tiver ID, é edição
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm();
  const isEditing = !!id;

  useEffect(() => {
    if (isEditing) {
      apiClient.get(`/projects/${id}`).then(res => {
        setValue('title', res.data.project.title);
        setValue('description', res.data.project.description);
      });
    }
  }, [id, isEditing, setValue]);

  const onSubmit = async (data) => {
    try {
      if (isEditing) {
        await apiClient.put(`/projects/${id}`, data);
      } else {
        await apiClient.post('/projects/', data);
      }
      navigate('/dashboard');
    } catch (error) {
      alert("Erro ao salvar projeto.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 flex justify-center">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 mr-4 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold">{isEditing ? 'Editar Projeto' : 'Novo Projeto'}</h1>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-2xl space-y-8">
          
          {/* Campo Título */}
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2 tracking-wider">Título do Projeto</label>
            <input 
              {...register("title", { required: true })}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-white text-xl focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600 transition-all"
              placeholder="Ex: Redesign do Sistema Horizon"
              autoFocus
            />
          </div>
          
          {/* Campo Descrição (Grande) */}
          <div>
            <label className="block text-sm font-bold text-blue-400 uppercase mb-2 tracking-wider">Descrição Detalhada & Escopo</label>
            <textarea 
              {...register("description")}
              rows={12} // Bem alto para ser confortável
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-gray-300 text-lg leading-relaxed focus:ring-2 focus:ring-blue-600 outline-none placeholder-gray-600 resize-y transition-all"
              placeholder="Descreva aqui o objetivo do projeto, stakeholders, requisitos técnicos e qualquer outra informação relevante..."
            />
          </div>

          {/* Botões */}
          <div className="flex justify-end pt-4 border-t border-gray-700">
            <button 
              type="button"
              onClick={() => navigate(-1)} 
              className="px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg mr-4 transition-colors text-lg font-medium"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-lg shadow-lg flex items-center gap-2 transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={20} />
              {isSubmitting ? 'Salvando...' : 'Salvar Projeto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}