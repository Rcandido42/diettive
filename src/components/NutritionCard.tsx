import { Flame, Beef, Wheat, Droplet, Leaf } from 'lucide-react';
import { MacroChart } from './MacroChart';

export const NutritionCard = ({ data }: { data: any }) => {
  if (!data) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white capitalize">{data.food_name}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 flex items-center">
            <Flame className="w-4 h-4 text-amber-500 mr-1" />
            <span className="font-semibold text-amber-600 dark:text-amber-400 mr-1">{data.calories}</span> kcal estimadas
          </p>
        </div>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <MacroRow icon={<Beef className="w-5 h-5 text-blue-500" />} label="Proteína" value={data.protein_g} color="bg-blue-500" />
          <MacroRow icon={<Wheat className="w-5 h-5 text-green-500" />} label="Carboidratos" value={data.carbs_g} color="bg-green-500" />
          <MacroRow icon={<Droplet className="w-5 h-5 text-amber-500" />} label="Gordura" value={data.fat_g} color="bg-amber-500" />
          {data.fiber_g !== undefined && (
            <MacroRow icon={<Leaf className="w-5 h-5 text-emerald-500" />} label="Fibra" value={data.fiber_g} color="bg-emerald-500" />
          )}
        </div>
        
        <div className="flex flex-col items-center justify-center">
          <MacroChart protein={data.protein_g} carbs={data.carbs_g} fat={data.fat_g} />
        </div>
      </div>

      {data.ai_comment && (
        <div className="bg-brand-50 dark:bg-brand-900/20 p-4 border-t border-brand-100 dark:border-brand-900/30 text-sm text-brand-800 dark:text-brand-300">
          <p className="italic">"{data.ai_comment}"</p>
        </div>
      )}
    </div>
  );
};

const MacroRow = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: number, color: string }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center space-x-3">
      {icon}
      <span className="text-gray-700 dark:text-gray-300 font-medium">{label}</span>
    </div>
    <div className="flex items-center space-x-3">
      <span className="font-bold text-gray-900 dark:text-white">{value}g</span>
    </div>
  </div>
);
