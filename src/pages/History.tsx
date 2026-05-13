import { useState } from 'react';
import { useScans } from '../hooks/useScans';
import { NutritionCard } from '../components/NutritionCard';
import { Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const History = () => {
  const { scans, loading, deleteScan } = useScans();
  const [selectedScan, setSelectedScan] = useState<any>(null);

  if (loading) return <div className="text-center py-20">A carregar histórico...</div>;

  if (scans.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-serif text-gray-900 dark:text-white mb-2">Ainda não há scans</h2>
        <p className="text-gray-500 dark:text-gray-400">As suas análises alimentares irão aparecer aqui.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white">O Seu Histórico</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Rever as suas refeições anteriores.</p>
        </div>
        <div className="text-sm font-medium text-gray-500 bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-100 dark:border-gray-700">
          {scans.length} registo(s)
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {scans.map((scan) => (
          <div key={scan.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow group relative cursor-pointer" onClick={() => setSelectedScan(scan)}>
            <div className="h-48 w-full bg-gray-100 dark:bg-gray-900 relative">
              <img src={scan.image_url} alt={scan.food_name} className="w-full h-full object-cover" />
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Eliminar este scan?')) deleteScan(scan.id, scan.image_url);
                }}
                className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white capitalize truncate">{scan.food_name}</h3>
              <div className="flex justify-between items-center mt-2">
                <span className="text-amber-500 font-medium">{scan.calories} kcal</span>
                <span className="text-xs text-gray-400">{format(new Date(scan.created_at), "d MMM, yyyy", { locale: ptBR })}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedScan(null)}>
          <div className="w-full max-w-2xl bg-transparent" onClick={e => e.stopPropagation()}>
            <div className="flex justify-end mb-4">
              <button onClick={() => setSelectedScan(null)} className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <NutritionCard data={selectedScan} />
          </div>
        </div>
      )}
    </div>
  );
};
