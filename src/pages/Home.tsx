import { useState } from 'react';
import { Camera, RefreshCw } from 'lucide-react';
import { analyzeFoodImage } from '../lib/gemini';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { NutritionCard } from '../components/NutritionCard.tsx';

interface NutritionResult {
  food_name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g?: number;
  ai_comment?: string;
  error?: string;
}

export const Home = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);
  const { user } = useAuth();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const data = await analyzeFoodImage(image);
      if (data.error) {
        toast.error(data.error);
        return;
      }
      setResult(data);
      
      // Save to history if logged in
      if (user) {
        const fileName = `scan-${Date.now()}.jpg`;
        const filePath = `${user.id}/${fileName}`;
        
        // Use base64 to Blob conversion logic or upload base64 directly (Supabase JS might need Blob or base64 options)
        const res = await fetch(image);
        const blob = await res.blob();

        const { error: uploadError } = await supabase.storage
          .from('scans')
          .upload(filePath, blob);
          
        if (!uploadError) {
          const { data: publicUrlData } = supabase.storage.from('scans').getPublicUrl(filePath);
          
          await supabase.from('scans').insert({
            user_id: user.id,
            image_url: publicUrlData.publicUrl,
            food_name: data.food_name,
            calories: data.calories,
            protein_g: data.protein_g,
            carbs_g: data.carbs_g,
            fat_g: data.fat_g,
            fiber_g: data.fiber_g,
            ai_comment: data.ai_comment
          });
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Erro ao analisar imagem.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white mb-4">
          Descubra o que está no seu prato
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Tire uma foto e deixe a nossa inteligência artificial analisar as calorias e macronutrientes da sua refeição em segundos.
        </p>
      </div>

      <div className="w-full max-w-3xl">
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="border-4 border-dashed border-gray-200 dark:border-gray-700 rounded-3xl p-12 text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer relative"
            >
              <input 
                type="file" 
                accept="image/*" 
                capture="environment"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
                <div className="bg-brand-100 dark:bg-brand-900/30 p-4 rounded-full text-brand-600 dark:text-brand-400">
                  <Camera className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-white">Tire uma foto ou faça upload</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">JPG, PNG até 5MB</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden"
            >
              <div className="relative h-64 md:h-96 w-full bg-gray-100 dark:bg-gray-900">
                <img src={image} alt="Food preview" className="w-full h-full object-cover" />
                {!result && !loading && (
                  <button 
                    onClick={reset}
                    className="absolute top-4 right-4 bg-white/80 dark:bg-black/50 backdrop-blur p-2 rounded-full hover:bg-white dark:hover:bg-black transition-colors"
                  >
                    <RefreshCw className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>
                )}
              </div>
              
              <div className="p-6 md:p-8">
                {!result ? (
                  <button 
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="w-full bg-brand-500 hover:bg-brand-600 text-white text-lg font-medium py-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {loading ? (
                      <span className="flex items-center space-x-2">
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>A analisar refeição...</span>
                      </span>
                    ) : (
                      "Analisar Nutrição"
                    )}
                  </button>
                ) : (
                  <div className="space-y-6">
                    <NutritionCard data={result} />
                    <button 
                      onClick={reset}
                      className="w-full border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300 font-medium py-3 rounded-xl transition-colors"
                    >
                      Analisar Outra Refeição
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
