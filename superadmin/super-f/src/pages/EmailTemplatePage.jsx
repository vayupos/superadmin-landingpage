import { useState, useEffect } from 'react';
import { Save, Info } from 'lucide-react';
import Card from '../components/ui/Card';
import { API_BASE_URL as BASE_URL } from '../config/api.js';

export default function EmailTemplatePage() {
  const [template, setTemplate] = useState({ subject: '', body: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const TEMPLATE_NAME = 'client_onboarding';
  const API_URL = `${BASE_URL}/api/admin/email-template/${TEMPLATE_NAME}`;

  useEffect(() => {
    fetchTemplate();
  }, []);

  const fetchTemplate = async () => {
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        setTemplate({ subject: data.subject, body: data.body });
      } else {
        // If not found, we can use a default
        setTemplate({
          subject: 'Welcome to Vayu POS',
          body: '<h2>Welcome, {{name}}!</h2><p>Your hotel, <b>{{hotel_name}}</b>, is onboarded.</p><p>Modules: {{modules}}</p><p>Discount: {{discount}}</p>'
        });
      }
    } catch (error) {
      console.error('Error fetching template:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Template saved successfully!' });
      } else {
        throw new Error('Failed to save template');
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save template. Please try again.' });
    } finally {
      setSaving(false);
      // Clear success message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Card 
        title="Email Template Management"
        subtitle="Customize the onboarding email sent to new clients automatically."
      >
        <div className="space-y-6">
          {message.text && (
            <div className={`p-4 rounded-xl text-sm font-medium ${
              message.type === 'success' 
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' 
                : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
            }`}>
              {message.text}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Email Subject
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white"
              value={template.subject}
              onChange={(e) => setTemplate({ ...template, subject: e.target.value })}
              placeholder="Enter email subject"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Email Body (HTML Supported)
              </label>
              <div className="group relative">
                <Info size={16} className="text-slate-400 cursor-help" />
                <div className="absolute right-0 bottom-full mb-2 w-64 p-3 bg-slate-900 text-white text-[11px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl border border-white/10">
                  <p className="font-bold mb-1">Available Placeholders:</p>
                  <ul className="list-disc ml-3 space-y-1">
                    <li>{"{{name}}"} - Owner's Name</li>
                    <li>{"{{hotel_name}}"} - Hotel/Business Name</li>
                    <li>{"{{modules}}"} - Selected SaaS Modules</li>
                    <li>{"{{discount}}"} - Applied Discount</li>
                  </ul>
                </div>
              </div>
            </div>
            <textarea
              className="w-full h-80 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-white/10 dark:bg-[#0b1f2a] dark:text-white ring-offset-slate-900"
              value={template.body}
              onChange={(e) => setTemplate({ ...template, body: e.target.value })}
              placeholder="Write your email body here..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all ${
                saving 
                  ? 'bg-slate-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-teal-500 to-cyan-400 hover:brightness-110 active:scale-95'
              }`}
            >
              {saving ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <Save size={18} />
              )}
              {saving ? 'Saving...' : 'Save Template'}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
