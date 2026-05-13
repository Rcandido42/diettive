import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { generateDietRecommendations } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import { RefreshCw, Zap, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const Recommendations = () => {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const [recommendation, setRecommendation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLatestRecommendation();
    }
  }, [user]);

  const fetchLatestRecommendation = async () => {
    try {
      const { data, error } = await supabase
        .from('recommendations')
        .select('*')
        .eq('user_id', user?.id)
        .order('generated_at', { ascending: false })
        .limit(1)
        .single();
        
      if (data) {
        setRecommendation(data.content);
      }
    } catch (e) {
      // Ignorar erro de no-rows
    }
  };

  const handleGenerate = async () => {
    if (!profile) return toast.error("Por favor, preencha o seu perfil primeiro.");
    
    setLoading(true);
    try {
      const result = await generateDietRecommendations(profile);
      
      // Save to db
      await supabase.from('recommendations').insert({
        user_id: user?.id,
        content: result
      });
      
      setRecommendation(result);
      toast.success("Plano atualizado com sucesso!");
    } catch (error) {
      toast.error("Erro ao gerar recomendações.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
        <Zap className="w-16 h-16 text-brand-500 mx-auto mb-6" />
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white mb-4">Planos Personalizados</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-lg mx-auto mb-8">
          Crie uma conta para receber recomendações de dieta ajustadas ao seu corpo, objetivos e restrições alimentares.
        </p>
      </div>
    );
  }

  if (profileLoading) return <div className="text-center py-20">A carregar...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">O Seu Plano Alimentar</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Gerado pela nossa IA com base no seu perfil.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center space-x-2 bg-brand-100 hover:bg-brand-200 text-brand-700 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 dark:text-brand-300 px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'A Gerar...' : 'Regerar Plano'}</span>
        </button>
      </div>

      {!recommendation && !loading && (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600">
          <p className="text-gray-500 dark:text-gray-400">Clique em "Regerar Plano" para obter a sua primeira recomendação.</p>
        </div>
      )}

      {loading && !recommendation && (
         <div className="text-center py-16">
           <RefreshCw className="w-8 h-8 animate-spin text-brand-500 mx-auto" />
           <p className="mt-4 text-gray-500">A processar o seu perfil e a criar o plano perfeito...</p>
         </div>
      )}

      {recommendation && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-medium text-gray-500 dark:text-gray-400 mb-2">Meta Diária</h2>
            <div className="text-4xl font-bold text-amber-500 font-serif">
              {recommendation.daily_calories_target} <span className="text-xl text-gray-400 font-sans font-normal">kcal</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-serif font-semibold mb-4 text-gray-900 dark:text-white flex items-center">
                <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                Alimentos a Privilegiar
              </h3>
              <ul className="space-y-2">
                {recommendation.foods_to_eat?.map((food: string, i: number) => (
                  <li key={i} className="flex items-start text-gray-700 dark:text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 mr-2 flex-shrink-0"></span>
                    <span>{food}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-serif font-semibold mb-4 text-gray-900 dark:text-white flex items-center">
                <XCircle className="w-5 h-5 text-red-500 mr-2" />
                Alimentos a Evitar
              </h3>
              <ul className="space-y-2">
                {recommendation.foods_to_avoid?.map((food: string, i: number) => (
                  <li key={i} className="flex items-start text-gray-700 dark:text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 mr-2 flex-shrink-0"></span>
                    <span>{food}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-serif font-semibold mb-4 text-gray-900 dark:text-white">Sugestões de Refeições</h3>
            <div className="space-y-6">
              {recommendation.weekly_meal_suggestions?.map((day: any, index: number) => (
                <div key={index} className="border-l-2 border-brand-200 dark:border-brand-900 pl-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">{day.day}</h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Pequeno-almoço:</span> {day.breakfast}</p>
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Almoço:</span> {day.lunch}</p>
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Jantar:</span> {day.dinner}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {recommendation.tips && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30">
               <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-3">Dicas Extras</h3>
               <ul className="list-disc pl-5 space-y-1 text-blue-700 dark:text-blue-400">
                 {recommendation.tips.map((tip: string, i: number) => <li key={i}>{tip}</li>)}
               </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
