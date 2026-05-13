import { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../contexts/AuthContext';
import { User, Activity, Shield, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Profile = () => {
  const { profile, loading, updateProfile } = useProfile();
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'physical' | 'preferences' | 'privacy'>('physical');
  const [formData, setFormData] = useState<any>({});
  const [saving, setSaving] = useState(false);

  // Initialize form data when profile loads
  if (profile && Object.keys(formData).length === 0 && !saving) {
    setFormData(profile);
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleMultiSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions, option => option.value);
    setFormData({ ...formData, dietary_restrictions: values });
  };

  const handleSave = async () => {
    setSaving(true);
    // Convert strings to numbers where appropriate
    const updates = {
      ...formData,
      weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
      height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
      age: formData.age ? parseInt(formData.age, 10) : null,
    };
    await updateProfile(updates);
    setSaving(false);
  };

  const calculateBMI = () => {
    if (!formData.weight_kg || !formData.height_cm) return null;
    const heightM = formData.height_cm / 100;
    return (formData.weight_kg / (heightM * heightM)).toFixed(1);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Tem a certeza que deseja eliminar a sua conta? Esta ação é irreversível.")) {
      // For proper deletion, typically an edge function is needed to delete auth.users
      // as client doesn't have permissions to delete from auth.users.
      // We will just sign out for this demo, or call a specific RPC.
      await signOut();
      alert("Para eliminar a conta completamente, por favor contacte o suporte ou implemente a Edge Function.");
    }
  };

  if (loading) return <div className="text-center py-20">A carregar perfil...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white">O Seu Perfil</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Gira os seus dados para recomendações mais precisas.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-100 dark:border-gray-700 overflow-x-auto">
          <TabButton 
            active={activeTab === 'physical'} 
            onClick={() => setActiveTab('physical')} 
            icon={<Activity className="w-5 h-5" />} 
            label="Dados Físicos" 
          />
          <TabButton 
            active={activeTab === 'preferences'} 
            onClick={() => setActiveTab('preferences')} 
            icon={<User className="w-5 h-5" />} 
            label="Personalização" 
          />
          <TabButton 
            active={activeTab === 'privacy'} 
            onClick={() => setActiveTab('privacy')} 
            icon={<Shield className="w-5 h-5" />} 
            label="Privacidade" 
          />
        </div>

        <div className="p-6 md:p-8">
          {activeTab === 'physical' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Peso (kg)" name="weight_kg" type="number" value={formData.weight_kg || ''} onChange={handleChange} />
                <InputField label="Altura (cm)" name="height_cm" type="number" value={formData.height_cm || ''} onChange={handleChange} />
                <InputField label="Idade" name="age" type="number" value={formData.age || ''} onChange={handleChange} />
                
                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sexo</label>
                  <select name="sex" value={formData.sex || ''} onChange={handleChange} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white">
                    <option value="">Selecione</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Prefiro não dizer">Prefiro não dizer</option>
                  </select>
                </div>

                <div className="flex flex-col space-y-1 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nível de Atividade</label>
                  <select name="activity_level" value={formData.activity_level || ''} onChange={handleChange} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white">
                    <option value="">Selecione</option>
                    <option value="Sedentário">Sedentário (pouco ou nenhum exercício)</option>
                    <option value="Leve">Leve (exercício leve 1-3 dias/semana)</option>
                    <option value="Moderado">Moderado (exercício moderado 3-5 dias/semana)</option>
                    <option value="Ativo">Ativo (exercício pesado 6-7 dias/semana)</option>
                    <option value="Muito ativo">Muito ativo (trabalho físico ou treino 2x/dia)</option>
                  </select>
                </div>
              </div>
              
              {calculateBMI() && (
                <div className="mt-6 p-4 bg-brand-50 dark:bg-brand-900/20 rounded-xl border border-brand-100 dark:border-brand-900/30 flex justify-between items-center">
                  <span className="text-brand-800 dark:text-brand-300 font-medium">O seu IMC calculado:</span>
                  <span className="text-2xl font-bold text-brand-600 dark:text-brand-400">{calculateBMI()}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <InputField label="Display Name" name="display_name" type="text" value={formData.display_name || ''} onChange={handleChange} />
                <InputField label="Username" name="username" type="text" value={formData.username || ''} onChange={handleChange} />
                
                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Objetivo de Dieta</label>
                  <select name="diet_goal" value={formData.diet_goal || ''} onChange={handleChange} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white">
                    <option value="">Selecione</option>
                    <option value="Perder peso">Perder peso</option>
                    <option value="Manter peso">Manter peso</option>
                    <option value="Ganhar massa muscular">Ganhar massa muscular</option>
                    <option value="Melhorar saúde geral">Melhorar saúde geral</option>
                  </select>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Restrições Alimentares (Ctrl+Click para vários)</label>
                  <select multiple name="dietary_restrictions" value={formData.dietary_restrictions || []} onChange={handleMultiSelect} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white h-32">
                    <option value="Vegetariano">Vegetariano</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Sem glúten">Sem glúten</option>
                    <option value="Sem lactose">Sem lactose</option>
                    <option value="Halal">Halal</option>
                    <option value="Kosher">Kosher</option>
                  </select>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Bio Breve</label>
                  <textarea name="bio" maxLength={200} rows={3} value={formData.bio || ''} onChange={handleChange} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white resize-none"></textarea>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <ToggleField label="Perfil Público" description="Permite que outros utilizadores vejam o seu perfil." name="is_public" checked={formData.is_public || false} onChange={handleChange} />
              <ToggleField label="Partilhar Histórico" description="Partilha os scans anónimos com a comunidade Diettive." name="share_history" checked={formData.share_history || false} onChange={handleChange} />
              <ToggleField label="Emails de Recomendações" description="Receba relatórios e dicas semanais." name="email_recommendations" checked={formData.email_recommendations || false} onChange={handleChange} />
              
              <div className="pt-8 mt-8 border-t border-red-100 dark:border-red-900/30">
                <h3 className="text-lg font-medium text-red-600 dark:text-red-400 mb-2">Zona de Perigo</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Uma vez eliminada, a sua conta não pode ser recuperada.</p>
                <button onClick={handleDeleteAccount} className="px-4 py-2 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 font-medium rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                  Eliminar Conta
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex justify-end">
          <button 
            onClick={handleSave} 
            disabled={saving}
            className="flex items-center space-x-2 bg-brand-500 hover:bg-brand-600 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-70"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'A Guardar...' : 'Guardar Alterações'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center space-x-2 px-6 py-4 font-medium text-sm transition-colors border-b-2 whitespace-nowrap ${
      active 
        ? 'border-brand-500 text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/10' 
        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const InputField = ({ label, name, type, value, onChange }: any) => (
  <div className="flex flex-col space-y-1">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
    <input 
      type={type} 
      name={name}
      value={value}
      onChange={onChange}
      className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-white"
    />
  </div>
);

const ToggleField = ({ label, description, name, checked, onChange }: any) => (
  <label className="flex items-start space-x-4 cursor-pointer group">
    <div className="relative mt-1">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="sr-only peer" />
      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 dark:peer-focus:ring-brand-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-brand-500"></div>
    </div>
    <div className="flex flex-col">
      <span className="font-medium text-gray-900 dark:text-white">{label}</span>
      <span className="text-sm text-gray-500 dark:text-gray-400">{description}</span>
    </div>
  </label>
);
