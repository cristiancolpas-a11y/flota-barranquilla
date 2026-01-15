
import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleDocument } from './types';
import VehicleForm from './components/VehicleForm';
import DocumentCard from './components/DocumentCard';
import DocumentViewer from './components/DocumentViewer';
import { getGeminiInsights } from './services/geminiService';
import { fetchVehiclesFromSheet } from './services/sheetService';
import { 
  Plus, 
  Search, 
  Car, 
  Shield, 
  Settings, 
  Flame, 
  Trash2, 
  Edit3, 
  BrainCircuit, 
  Bell,
  ChevronRight,
  TrendingDown,
  RefreshCw,
  CloudDownload,
  AlertTriangle,
  ExternalLink,
  TableProperties,
  FileText,
  Eye,
  CreditCard
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const App: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | undefined>();
  const [aiInsights, setAiInsights] = useState<Record<string, string>>({});
  const [isLoadingAi, setIsLoadingAi] = useState<Record<string, boolean>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  
  // State for Document Viewer
  const [viewerDoc, setViewerDoc] = useState<{url: string, title: string} | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('autoseguro_vehicles');
    if (saved) {
      setVehicles(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('autoseguro_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  const handleSyncSheet = async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const sheetVehicles = await fetchVehiclesFromSheet();
      
      setVehicles(prev => {
        const merged = [...prev];
        sheetVehicles.forEach(newV => {
          const index = merged.findIndex(v => v.plate === newV.plate);
          if (index !== -1) {
            merged[index] = { ...merged[index], ...newV, id: merged[index].id };
          } else {
            merged.push(newV);
          }
        });
        return merged;
      });
      
      console.log(`Sync successful: ${sheetVehicles.length} vehicles loaded.`);
    } catch (error) {
      setSyncError('Error de sincronización. Verifica las columnas en el Sheet.');
      console.error(error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddVehicle = (vehicle: Vehicle) => {
    if (editingVehicle) {
      setVehicles(vehicles.map(v => v.id === vehicle.id ? vehicle : v));
    } else {
      setVehicles([...vehicles, vehicle]);
    }
    setShowForm(false);
    setEditingVehicle(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este vehículo?')) {
      setVehicles(vehicles.filter(v => v.id !== id));
    }
  };

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setShowForm(true);
  };

  const fetchAiInsights = async (vehicle: Vehicle) => {
    setIsLoadingAi(prev => ({ ...prev, [vehicle.id]: true }));
    const insights = await getGeminiInsights(vehicle);
    setAiInsights(prev => ({ ...prev, [vehicle.id]: insights }));
    setIsLoadingAi(prev => ({ ...prev, [vehicle.id]: false }));
  };

  const openViewer = (url: string, title: string) => {
    setViewerDoc({ url, title });
  };

  const filteredVehicles = vehicles.filter(v => 
    v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAlerts = vehicles.reduce((acc, v) => {
    const docs = [v.soat, v.rtm, v.extinguisher];
    const alerts = docs.filter(d => {
      const diff = new Date(d.expiryDate).getTime() - new Date().getTime();
      return diff < 30 * 24 * 60 * 60 * 1000;
    }).length;
    return acc + alerts;
  }, 0);

  const chartData = [
    { name: 'Vigentes', value: Math.max(0, vehicles.length * 3 - totalAlerts), color: '#10b981' },
    { name: 'Alertas', value: totalAlerts, color: '#f59e0b' },
  ];

  const SHEET_PUBLIC_URL = "https://docs.google.com/spreadsheets/d/1GPfhWOUM8As4vVRirzWgSzFwvQ01I6EAc14uGoWc98U/edit?gid=1506825194";

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {/* Header */}
      <header className="bg-indigo-700 text-white pt-8 pb-16 px-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-extrabold flex items-center gap-2">
              <Shield className="fill-white" />
              Flota Gerencia Barranquilla
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-indigo-100 opacity-90 text-sm">Hoja: ALERTA_CAMIONES</p>
              <a 
                href={SHEET_PUBLIC_URL} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-indigo-200 hover:text-white transition-colors"
                title="Abrir Google Sheet"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={handleSyncSheet}
              disabled={isSyncing}
              className={`p-2.5 rounded-full transition-all flex items-center gap-2 ${isSyncing ? 'bg-indigo-800' : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-900/20'}`}
              title="Sincronizar con Google Sheets"
            >
              <RefreshCw size={22} className={isSyncing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline text-sm font-semibold">Sincronizar</span>
            </button>
            <button className="relative p-2.5 bg-indigo-600 rounded-full hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-900/20">
              <Bell size={22} />
              {totalAlerts > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-indigo-700 text-[10px] flex items-center justify-center font-bold animate-pulse">
                  {totalAlerts}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="max-w-5xl mx-auto -mb-24 px-2">
          <div className="bg-white rounded-2xl shadow-xl p-2 flex gap-2">
            <div className="flex-1 flex items-center gap-3 px-4 py-2">
              <Search className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Busca camión por placa..."
                className="w-full focus:outline-none text-gray-700 font-medium placeholder-gray-300"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              <Plus size={20} />
              <span className="hidden md:inline">Nuevo Vehículo</span>
            </button>
          </div>
          {syncError && (
            <div className="mt-4 bg-red-50 text-red-700 p-3 rounded-xl flex items-center gap-2 text-sm border border-red-100 animate-bounce">
              <AlertTriangle size={18} />
              {syncError}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto mt-20 px-4">
        
        {/* Dashboard Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-6">
            <div className="h-24 w-24">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={30}
                    outerRadius={45}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Estado de Flota</p>
              <h3 className="text-2xl font-bold text-gray-900">{vehicles.length} Camiones</h3>
              <p className="text-yellow-600 text-xs font-semibold flex items-center gap-1">
                <TrendingDown size={12} /> {totalAlerts} alertas críticas
              </p>
            </div>
          </div>

          <div className="md:col-span-2 bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 rounded-2xl shadow-lg text-white flex justify-between items-center relative overflow-hidden">
            <div className="z-10 relative">
              <h3 className="text-xl font-bold mb-1">Visor de Documentos Activo</h3>
              <p className="text-indigo-100 text-sm mb-4 max-w-sm">
                Acceso rápido a los 3 PDFs principales: Tarjeta de Propiedad, SOAT y RTM.
              </p>
              <div className="flex flex-wrap gap-2">
                <div className="px-2 py-0.5 bg-white/20 rounded text-[9px] font-mono flex items-center gap-1">
                  <TableProperties size={10} /> SINCRONIZACIÓN AUTOMÁTICA
                </div>
                <div className="px-2 py-0.5 bg-green-500/30 rounded text-[9px] font-semibold flex items-center gap-1">
                  <CloudDownload size={10} /> 3 PDFS HABILITADOS
                </div>
              </div>
            </div>
            <BrainCircuit size={120} className="absolute -right-4 -bottom-4 text-white/10" />
          </div>
        </section>

        {/* Vehicles List */}
        <section className="space-y-8 mb-12">
          {filteredVehicles.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-300">
                <Car size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">No hay camiones</h3>
              <p className="text-gray-500">Usa el botón "Sincronizar" para importar los datos desde el Sheet.</p>
            </div>
          ) : (
            filteredVehicles.map(vehicle => (
              <div key={vehicle.id} className="bg-white rounded-3xl border shadow-sm overflow-hidden transition-all hover:shadow-md group">
                <div className="p-6 border-b bg-gray-50/50 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-inner group-hover:bg-indigo-700 transition-colors">
                      {vehicle.plate.substring(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-gray-900 uppercase tracking-tight">
                          {vehicle.plate}
                        </h2>
                        <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest border border-indigo-200">HOJA NUBE</span>
                      </div>
                      <p className="text-gray-500 text-sm font-medium">{vehicle.brand}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleEdit(vehicle)}
                      className="p-2.5 text-gray-500 hover:bg-white hover:text-indigo-600 rounded-xl border border-transparent hover:border-indigo-100 transition-all shadow-sm"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(vehicle.id)}
                      className="p-2.5 text-gray-500 hover:bg-white hover:text-red-600 rounded-xl border border-transparent hover:border-red-100 transition-all shadow-sm"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <DocumentCard 
                    title="Tarjeta Propiedad" 
                    doc={{
                      url: vehicle.propertyCardUrl,
                      expiryDate: '2099-12-31', // Documento permanente
                      lastRenewalDate: vehicle.lastUpdate,
                      status: 'active'
                    }} 
                    icon={<CreditCard size={20} />} 
                    onViewDoc={openViewer}
                  />
                  <DocumentCard 
                    title="SOAT" 
                    doc={vehicle.soat} 
                    icon={<Shield size={20} />} 
                    onViewDoc={openViewer}
                  />
                  <DocumentCard 
                    title="RTM" 
                    doc={vehicle.rtm} 
                    icon={<Settings size={20} />} 
                    onViewDoc={openViewer}
                  />
                  <DocumentCard 
                    title="Extintor" 
                    doc={vehicle.extinguisher} 
                    icon={<Flame size={20} />} 
                  />
                </div>

                <div className="px-6 pb-6">
                  <div className="bg-indigo-50/40 rounded-2xl p-5 border border-indigo-100/50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-widest">
                        <BrainCircuit size={16} />
                        Análisis IA
                      </div>
                      <button 
                        onClick={() => fetchAiInsights(vehicle)}
                        disabled={isLoadingAi[vehicle.id]}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors bg-white px-2 py-1 rounded-lg border border-indigo-100 shadow-sm"
                      >
                        {isLoadingAi[vehicle.id] ? 'Procesando...' : (aiInsights[vehicle.id] ? 'Re-analizar' : 'Analizar Estado')}
                        {!isLoadingAi[vehicle.id] && <ChevronRight size={12} />}
                      </button>
                    </div>
                    
                    {aiInsights[vehicle.id] ? (
                      <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-line bg-white/80 p-4 rounded-xl border border-indigo-100 shadow-sm">
                        {aiInsights[vehicle.id]}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-xs italic py-2 px-1">
                        Haz clic en analizar para obtener el estado legal y de seguridad de {vehicle.plate}.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      <footer className="max-w-5xl mx-auto px-4 pb-12 text-center">
        <div className="h-px bg-gray-200 mb-8 w-full opacity-50"></div>
        <p className="text-gray-400 text-sm font-medium">
          Flota Gerencia Barranquilla Pro v2.7 • Gestión de 3 PDFs Principales
        </p>
      </footer>

      {showForm && (
        <VehicleForm 
          onClose={() => {
            setShowForm(false);
            setEditingVehicle(undefined);
          }} 
          onSubmit={handleAddVehicle} 
          initialData={editingVehicle}
        />
      )}

      {/* Document Viewer Modal */}
      {viewerDoc && (
        <DocumentViewer 
          url={viewerDoc.url} 
          title={viewerDoc.title} 
          onClose={() => setViewerDoc(null)} 
        />
      )}
    </div>
  );
};

export default App;