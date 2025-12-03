import React from 'react';
import { CheckCircle, Clock, PlayCircle } from 'lucide-react';
import { clsx } from 'clsx';

const STATUS_CONFIG = {
  PENDING: { color: 'bg-gray-700 text-gray-300 border-gray-600', icon: Clock, label: 'Pendente' },
  RUNNING: { color: 'bg-blue-900/50 text-blue-300 border-blue-800', icon: PlayCircle, label: 'Executando' },
  DONE:    { color: 'bg-green-900/50 text-green-300 border-green-800', icon: CheckCircle, label: 'Concluído' }
};

export function TaskCard({ task, onStatusChange }) {
  const currentConfig = STATUS_CONFIG[task.status];
  const Icon = currentConfig.icon;

  const handleClick = () => {
    let nextStatus = '';
    if (task.status === 'PENDING') nextStatus = 'RUNNING';
    else if (task.status === 'RUNNING') nextStatus = 'DONE';
    else if (task.status === 'DONE') {
      if (window.confirm("Voltar para Pendente?")) nextStatus = 'PENDING';
      else return;
    }
    if (nextStatus) onStatusChange(task.id, nextStatus);
  };

  return (
    <div className="bg-gray-700 p-3 rounded-lg shadow-sm border border-gray-600 hover:border-gray-500 transition-all">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-white text-sm">{task.title}</h4>
      </div>
      
      <div className="flex justify-between items-center mt-2">
        <button 
          onClick={handleClick}
          className={clsx(
            "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border cursor-pointer transition-colors",
            currentConfig.color
          )}
        >
          <Icon size={12} />
          {currentConfig.label}
        </button>
      </div>
      
      {task.description && <p className="text-xs text-gray-400 mt-2">{task.description}</p>}
    </div>
  );
}