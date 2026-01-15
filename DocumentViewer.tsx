
import React from 'react';
import { X, ExternalLink, FileText, AlertCircle, Info } from 'lucide-react';

interface DocumentViewerProps {
  url: string;
  title: string;
  onClose: () => void;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ url, title, onClose }) => {
  // Transformar links de Google Drive para visualización correcta en iframe
  const getEmbedUrl = (originalUrl: string) => {
    let embed = originalUrl;
    
    if (embed.includes('drive.google.com')) {
      // Caso 1: drive.google.com/file/d/ID/view...
      if (embed.includes('/view')) {
        embed = embed.replace('/view', '/preview');
      }
      // Caso 2: drive.google.com/file/d/ID/edit...
      else if (embed.includes('/edit')) {
        embed = embed.replace('/edit', '/preview');
      }
      // Caso 3: drive.google.com/open?id=ID
      else if (embed.includes('open?id=')) {
        const id = new URL(embed).searchParams.get('id');
        embed = `https://drive.google.com/file/d/${id}/preview`;
      }
      
      // Asegurar que termine en preview si es de drive
      if (!embed.includes('/preview') && embed.includes('/file/d/')) {
          // Intentar insertar preview al final o antes de parámetros de búsqueda
          const parts = embed.split('?');
          if (!parts[0].endsWith('/preview')) {
              parts[0] = parts[0].replace(/\/$/, '') + '/preview';
          }
          embed = parts.join('?');
      }
    }
    return embed;
  };

  const embedUrl = getEmbedUrl(url);
  const isGoogleDrive = url.includes('drive.google.com');

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[60] p-0 md:p-4">
      <div className="bg-white w-full h-full md:max-w-6xl md:h-[95vh] md:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Toolbar */}
        <div className="bg-gray-900 text-white p-4 flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg hidden sm:block">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold truncate max-w-[180px] md:max-w-xl">{title}</h2>
              <div className="flex items-center gap-1.5 text-[10px] text-indigo-300 uppercase tracking-widest font-bold">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                Visualización en línea
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-xs font-bold flex items-center gap-2"
              title="Abrir en nueva pestaña"
            >
              <ExternalLink size={16} />
              <span className="hidden sm:inline">ORIGINAL</span>
            </a>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-red-500 rounded-full transition-all text-white/70 hover:text-white"
              title="Cerrar"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Viewer Area */}
        <div className="flex-grow bg-gray-200 relative flex flex-col">
          {/* Iframe for PDF/Docs */}
          <iframe 
            src={embedUrl} 
            className="w-full h-full border-none bg-white"
            title={title}
            allow="autoplay"
          />
          
          {/* Helpful info bar */}
          <div className="bg-indigo-50 border-t border-indigo-100 p-2 flex items-center justify-center gap-2 text-[11px] text-indigo-700 font-medium">
            <Info size={14} />
            Si el documento no aparece o solicita permisos, usa el botón "ABRIR EXTERNO"
          </div>
        </div>

        {/* Mobile Footer Actions */}
        <div className="p-4 bg-white border-t flex gap-3 md:hidden">
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg active:scale-95 transition-all"
          >
            <ExternalLink size={18} />
            ABRIR EXTERNO
          </a>
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold border border-gray-200"
          >
            CERRAR
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;
