import { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import { useTheme } from '../context/ThemeContext.jsx';
import { getThemeConfig } from '../theme/designSystem.js';
import { API_BASE_URL } from '../config/api.js';
import { Save, Plus, Trash2, Calculator, Package } from 'lucide-react';

export default function PricingStructure() {
  const [modules, setModules] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const { theme } = useTheme();
  const themeConfig = getThemeConfig(theme);
  const inputClass = themeConfig.classes['input-field'];
  const primaryButton = themeConfig.classes['primary-button'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [modulesRes, bundlesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/pricing-modules`),
        fetch(`${API_BASE_URL}/api/admin/pricing-bundles`)
      ]);
      const modulesData = await modulesRes.json();
      const bundlesData = await bundlesRes.json();
      setModules(Array.isArray(modulesData) ? modulesData : []);
      setBundles(Array.isArray(bundlesData) ? bundlesData : []);
    } catch (err) {
      console.error("Failed to fetch pricing data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleModulePriceChange = (id, newPrice) => {
    setModules(prev => prev.map(m => m.id === id ? { ...m, price: parseFloat(newPrice) || 0 } : m));
  };

  const saveModules = async () => {
    setSaving(true);
    try {
      for (const module of modules) {
        await fetch(`${API_BASE_URL}/api/admin/pricing-modules`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(module)
        });
      }
      setMessage({ text: 'Pricing modules updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Failed to update pricing modules.', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  const createBundle = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const bundleName = formData.get('bundle_name');
    const selectedModules = modules.filter(m => formData.get(`module_${m.id}`) === 'on' || m.is_base).map(m => m.name);
    const discount = parseFloat(formData.get('discount')) || 0;
    
    // Calculate total price
    const totalPrice = modules
      .filter(m => selectedModules.includes(m.name))
      .reduce((sum, m) => sum + m.price, 0);
    
    const finalPrice = Math.max(0, totalPrice - discount);

    const bundleData = {
      name: bundleName,
      modules: selectedModules,
      total_price: totalPrice,
      discount: discount,
      final_price: finalPrice
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/pricing-bundles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bundleData)
      });
      if (res.ok) {
        setMessage({ text: 'Bundle created successfully!', type: 'success' });
        fetchData();
        e.target.reset();
      }
    } catch (err) {
      setMessage({ text: 'Failed to create bundle.', type: 'error' });
    }
  };

  const deleteBundle = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bundle?")) return;
    try {
      await fetch(`${API_BASE_URL}/api/admin/pricing-bundles/${id}`, { method: 'DELETE' });
      setBundles(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      console.error("Failed to delete bundle", err);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading Pricing Structure...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Pricing Structure</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Manage base module prices and create dynamic bundles.</p>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg mb-4 ${message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Module Pricing */}
        <Card title="Module-wise Pricing" icon={<Calculator size={20} />} 
          actions={
            <button onClick={saveModules} disabled={saving} className={`${primaryButton} flex items-center gap-2 px-4 py-2`}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save All'}
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10">
                  <th className="py-3 font-semibold text-slate-700 dark:text-slate-200">Module Name</th>
                  <th className="py-3 font-semibold text-slate-700 dark:text-slate-200">Base Price (₹)</th>
                  <th className="py-3 font-semibold text-slate-700 dark:text-slate-200">Type</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(modules) && modules.map((m) => (
                  <tr key={m.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="py-4 text-slate-800 dark:text-slate-100 font-medium">{m.name}</td>
                    <td className="py-4">
                      <input 
                        type="number" 
                        value={m.price} 
                        onChange={(e) => handleModulePriceChange(m.id, e.target.value)}
                        className={`${inputClass} w-32`}
                      />
                    </td>
                    <td className="py-4">
                      {m.is_base ? (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold uppercase">Base (Mandatory)</span>
                      ) : (
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-bold uppercase dark:bg-white/10 dark:text-slate-400">Add-on</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Create Bundle */}
        <Card title="Create Bundle" icon={<Plus size={20} />}>
          <form onSubmit={createBundle} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Bundle Name</label>
              <input name="bundle_name" required placeholder="e.g. Standard Pack" className={inputClass} />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Included Modules</label>
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
                {Array.isArray(modules) && modules.map(m => (
                  <label key={m.id} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      name={`module_${m.id}`} 
                      disabled={m.is_base}
                      defaultChecked={m.is_base}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" 
                    />
                    <span className={`text-sm ${m.is_base ? 'text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>
                      {m.name} {m.is_base && '(Required)'}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Discount Amount (₹)</label>
                <input name="discount" type="number" defaultValue="0" className={inputClass} />
              </div>
            </div>

            <button type="submit" className={`${primaryButton} w-full py-3 flex items-center justify-center gap-2`}>
              <Plus size={18} /> Create Bundle Plan
            </button>
          </form>
        </Card>
      </div>

      {/* Existing Bundles */}
      <Card title="Dynamic Bundles (Landing CMS Ready)" icon={<Package size={20} />}>
        {!Array.isArray(bundles) || bundles.length === 0 ? (
          <p className="text-slate-500 py-4 italic">No bundles created yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {bundles.map(bundle => (
              <div key={bundle.id} className="p-6 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f2530] shadow-sm hover:shadow-md transition-all relative group">
                <button 
                  onClick={() => deleteBundle(bundle.id)}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{bundle.name}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {Array.isArray(bundle.modules) && bundle.modules.map(mod => (
                    <span key={mod} className="px-2 py-1 bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      {mod}
                    </span>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>Subtotal:</span>
                    <span className="line-through">₹{bundle.total_price}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600 font-medium">
                    <span>Discount:</span>
                    <span>-₹{bundle.discount}</span>
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100 dark:border-white/10">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Final Monthly:</span>
                    <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">₹{bundle.final_price}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
