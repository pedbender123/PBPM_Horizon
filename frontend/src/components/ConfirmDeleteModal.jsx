import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, title, message }) {
  const [verification, setVerification] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (verification === '123456') {
      onConfirm();
      onClose();
      setVerification('');
    } else {
      alert("Código incorreto!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 text-center">
          <div className="mx-auto w-12 h-12 bg-red-900/50 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="text-red-500" size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-gray-400 text-sm mb-6">{message}</p>
          
          <div className="text-left mb-4">
            <label className="text-xs text-gray-500 uppercase font-bold">Digite "123456" para confirmar</label>
            <input 
              type="text" 
              className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-lg p-2 text-white focus:ring-2 focus:ring-red-500 outline-none"
              value={verification}
              onChange={(e) => setVerification(e.target.value)}
              placeholder="123456"
              autoFocus
            />
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors">Cancelar</button>
            <button 
                onClick={handleConfirm} 
                disabled={verification !== '123456'}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors"
            >
                Excluir Definitivamente
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}