import React, { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import { useTheme } from '../context/ThemeContext.jsx'
import { getThemeConfig } from '../theme/designSystem.js'
import { API_BASE_URL } from '../config/api.js'

import { mockLeads } from '../mockData.js'

const LeadsPage = () => {
	const [leads, setLeads] = useState([])
	const [selectedLead, setSelectedLead] = useState(null)
	const { theme } = useTheme()
	const themeConfig = getThemeConfig(theme)

	const getAuthHeaders = () => {
		const token = localStorage.getItem('admin_token') || localStorage.getItem('token')
		return token ? { Authorization: `Bearer ${token}` } : {}
	}

	const handleStatusUpdate = async (id, newStatus) => {
		try {
			const response = await fetch(`${API_BASE_URL}/api/v1/admin/leads/${id}/status`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
				body: JSON.stringify({ status: newStatus })
			})
			if (!response.ok) throw new Error('Failed to update status')
			
			const data = await response.json()
			if (data.success) {
				// Update local state
				setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l))
				if (selectedLead && selectedLead.id === id) {
					setSelectedLead({ ...selectedLead, status: newStatus })
				}
			}
		} catch (error) {
			console.error('Error updating status:', error)
			alert('Failed to update status')
		}
	}

	useEffect(() => {
		const fetchLeads = async () => {
			try {
				const response = await fetch(`${API_BASE_URL}/api/v1/admin/leads`, {
					headers: { ...getAuthHeaders() }
				})
				if (!response.ok) {
					throw new Error(`Failed to fetch leads: ${response.status}`)
				}
				const data = await response.json()
				if (data.success && data.data && Array.isArray(data.data.leads)) {
					setLeads(data.data.leads)
				} else {
					setLeads([])
				}
			} catch (error) {
				console.warn('Backend API unavailable. Mock leads are being loaded.', error)
				setLeads(mockLeads)
			}
		}

		fetchLeads()
	}, [])

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Leads</h1>
			</div>

			{leads.length === 0 ? (
				<Card>
					<p className="text-center text-slate-600 dark:text-slate-200">No Leads Available</p>
				</Card>
			) : (
				<Card title="All Leads">
					<div className="overflow-x-auto">
						<table className="min-w-full">
							<thead className="border-b border-slate-200 text-left text-xs font-semibold uppercase text-slate-600 dark:border-white/10 dark:text-slate-200">
								<tr>
									<th className="px-4 py-3 text-sm">Name</th>
									<th className="px-4 py-3 text-sm">Email</th>
									<th className="px-4 py-3 text-sm">Phone</th>
									<th className="px-4 py-3 text-sm">Plan</th>
									<th className="px-4 py-3 text-sm">Status</th>
									<th className="px-4 py-3 text-sm">Created At</th>
									<th className="px-4 py-3 text-sm">Action</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-200 dark:divide-white/10">
								{leads.map((lead, index) => (
									<tr key={`${lead.email || 'lead'}-${index}`} className="hover:bg-slate-100 dark:hover:bg-white/5">
										<td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{lead.name || lead.ownerName || '-'}</td>
										<td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{lead.email || '-'}</td>
										<td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{lead.phone || '-'}</td>
										<td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
											<span className="font-bold text-blue-600 dark:text-blue-400 capitalize">{lead.selected_plan || 'Custom'}</span>
										</td>
										<td className="px-4 py-3 text-sm">
											<span className={`px-2 py-1 rounded-full text-xs font-medium ${
												lead.status === 'converted' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
												lead.status === 'contacted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
												'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
											}`}>
												{lead.status || 'new'}
											</span>
										</td>
										<td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
											{lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '-'}
										</td>
										<td className="px-4 py-3 text-sm">
											<button
												onClick={() => setSelectedLead(lead)}
												className={themeConfig.classes['primary-button']}
											>
												View
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</Card>
			)}

			{selectedLead && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
					<div className="max-w-lg w-full rounded-lg border border-slate-200 bg-white p-6 text-slate-800 shadow-xl dark:border-white/10 dark:bg-[#0e2a33] dark:text-white">
						<div className="flex items-center justify-between mb-4">
							<h2 className="text-lg font-semibold text-slate-900 dark:text-white">Lead Details</h2>
							<button
								onClick={() => setSelectedLead(null)}
								className="text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-white"
							>
								✕
							</button>
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
							<div>
								<p className="text-slate-500 dark:text-slate-300">Name</p>
								<p className="font-medium text-slate-800 dark:text-white">{selectedLead.name || selectedLead.ownerName || '-'}</p>
							</div>
							<div>
								<p className="text-slate-500 dark:text-slate-300">Email</p>
								<p className="font-medium text-slate-800 dark:text-white">{selectedLead.email || '-'}</p>
							</div>
							<div>
								<p className="text-slate-500 dark:text-slate-300">Phone</p>
								<p className="font-medium text-slate-800 dark:text-white">{selectedLead.phone || '-'}</p>
							</div>
							<div>
								<p className="text-slate-500 dark:text-slate-300">Current Status</p>
								<div className="mt-1">
									<select 
										value={selectedLead.status || 'new'}
										onChange={(e) => handleStatusUpdate(selectedLead.id, e.target.value)}
										className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
									>
										<option value="new">New</option>
										<option value="contacted">Contacted</option>
										<option value="converted">Converted</option>
									</select>
								</div>
							</div>
							<div>
								<p className="text-slate-500 dark:text-slate-300">Selected Plan</p>
								<p className="font-bold text-blue-600 dark:text-blue-400 capitalize">{selectedLead.selected_plan || 'Custom'}</p>
							</div>
							<div>
								<p className="text-slate-500 dark:text-slate-300">Created At</p>
								<p className="font-medium text-slate-800 dark:text-white">
									{selectedLead.created_at ? new Date(selectedLead.created_at).toLocaleString() : '-'}
								</p>
							</div>
							<div className="sm:col-span-2">
								<p className="text-slate-500 dark:text-slate-300">Message</p>
								<p className="font-medium whitespace-pre-wrap text-slate-800 dark:text-white p-3 bg-slate-50 dark:bg-white/5 rounded-md mt-1">
									{selectedLead.message || '-'}
								</p>
							</div>
						</div>
						<div className="mt-6 flex justify-end">
							<button
								onClick={() => setSelectedLead(null)}
								className={themeConfig.classes['primary-button']}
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

export default LeadsPage
