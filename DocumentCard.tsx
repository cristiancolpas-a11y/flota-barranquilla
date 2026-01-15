
import React from 'react';
import { VehicleDocument } from '../types';
import { calculateStatus, getStatusColor, formatDate } from '../utils';
import { Calendar, Clock, Eye, FileText } from 'lucide-react';

interface DocumentCardProps {
  title: string;
  doc: VehicleDocument;
  icon: React.ReactNode;
  onViewDoc?: (url: string, title: string) => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ title, doc, icon, onViewDoc }) => {
  const isPermanent = title.toLowerCase().includes('propiedad') || title.toLowerCase().includes('tarjeta');
  const status = isPermanent ? 'active' : calculateStatus(doc.expiryDate);
  const colorClass = getStatusColor(status);

  const handleView = (e: React.MouseEvent) => {
    if (doc.url && onViewDoc) {
      e.preventDefault();
      onViewDoc(doc.url, `${title} - Documento`);
    }
  };

  return (
    <div className={`p-4 rounded-xl border shadow-sm transition-all hover:shadow-md bg-white flex flex-col h-full`}>
      <div className="flex justify-between items-start mb-3">
        <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
          {icon}
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>
          {isPermanent ? 'Documento Permanente' : (status === 'active' ? 'Vigente' : status === 'warning' ? 'Pronto a vencer' : 'Vencido')}
        </span>
      </div>
      
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      
      <div className="space-y-2 text-sm text-gray-600 flex-grow">
        {!isPermanent && (
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-gray-400" />
            <span>Vence: <span className="font-medium text-gray-800">{formatDate(doc.expiryDate)}</span></span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-gray-400" />
          <span>Sincronizado: {formatDate(doc.lastRenewalDate)}</span>
        </div>
      </div>

      {doc.url ? (
        <button 
          onClick={handleView}
          className="mt-4 flex items-center justify-center gap-2 py-2 px-3 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors border border-indigo-700 shadow-sm"
        >
          <Eye size={14} />
          VISUALIZAR PDF
        </button>
      ) : (
        <div className="mt-4 py-2 px-3 bg-gray-50 text-gray-400 rounded-lg text-[10px] text-center italic border border-gray-100">
          Sin documento adjunto
        </div>
      )}
    </div>
  );
};

export default DocumentCard;
