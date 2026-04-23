import { useEffect, useState } from 'react'
import { Eye, RotateCcw, Trash2, X } from 'lucide-react'
import Card from '../components/ui/Card'
import { API_BASE_URL } from '../config/api.js'

const statusStyles = {
  active: 'border border-emerald-400/40 bg-emerald-100 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200',
  mail_sent: 'border border-indigo-400/40 bg-indigo-100 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-indigo-200',
  onboarding_completed: 'border border-cyan-400/40 bg-cyan-100 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200',
}

export default function DeletedClients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedClient, setSelectedClient] = useState(null)

  useEffect(() => {
    fetchDeletedClients()
  }, [])

  const fetchDeletedClients = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/admin/clients/deleted`)
      if (!response.ok) throw new Error('Failed to fetch deleted clients')
      const data = await response.json()
      setClients(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (id) => {
    if (!window.confirm("Are you sure you want to restore this client?")) return
    try {
      const response = await fetch(`${API_BASE_URL}/admin/clients/restore/${id}`, {
        method: 'POST',
      })
      if (!response.ok) throw new Error('Failed to restore client')
      alert('Client restored successfully!')
      fetchDeletedClients()
    } catch (error) {
      alert(error.message)
    }
  }

  if (loading) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Loading deleted clients...</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Deleted Clients</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Manage and restore recently deleted client records.</p>
      </div>

      <Card title="Recently Deleted">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="min-w-full text-left">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600 dark:bg-white/5 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Hotel Name</th>
                <th className="px-4 py-3">Owner Name</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Deleted Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-white/10 dark:bg-[#0b1f2a]/70">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-600 dark:text-slate-300">
                    No deleted clients found.
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-100 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-slate-900 dark:text-white font-bold uppercase">{client.hotel_name}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{client.owner_name}</td>
                    <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{client.mobile}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyles[client.status] || 'bg-slate-100 text-slate-600'}`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                      {new Date(client.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedClient(client)}
                          className="p-2 text-cyan-600 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-cyan-500/10 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleRestore(client.id)}
                          className="p-2 text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="Restore Client"
                        >
                          <RotateCcw size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Details Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-[#0e2a33] rounded-3xl p-8 shadow-2xl relative border border-slate-200 dark:border-white/10">
            <button onClick={() => setSelectedClient(null)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors">
              <X size={20} className="text-slate-500" />
            </button>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Client Details</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Hotel Name</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white uppercase">{selectedClient.hotel_name}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Owner Name</p>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{selectedClient.owner_name}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Email</p>
                <p className="text-slate-700 dark:text-slate-200">{selectedClient.email}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Mobile</p>
                <p className="text-slate-700 dark:text-slate-200">{selectedClient.mobile}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Modules</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedClient.selected_modules?.map(m => (
                    <span key={m} className="px-3 py-1 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium border border-slate-200 dark:border-white/10">
                      {m}
                    </span>
                  )) || 'No modules selected'}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Discount</p>
                <p className="text-emerald-600 font-bold">{selectedClient.discount || 'None'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Plan</p>
                <p className="text-blue-600 font-bold">{selectedClient.selected_plan || 'Custom'}</p>
              </div>
            </div>
            <div className="mt-8 flex gap-4">
              <button 
                onClick={() => handleRestore(selectedClient.id)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
              >
                Restore Now
              </button>
              <button 
                onClick={() => setSelectedClient(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold py-3 rounded-2xl border border-slate-200 dark:border-white/10 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
