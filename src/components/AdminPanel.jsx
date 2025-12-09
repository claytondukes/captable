import { useState, useEffect } from 'react'
import { 
  Plus, Trash2, Save, Download, Upload, Users, DollarSign, 
  TrendingUp, Settings, AlertCircle, CheckCircle, X
} from 'lucide-react'
import config from '../config'

// Format helpers
const formatCurrency = (amount) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)

const formatNumber = (num) => 
  new Intl.NumberFormat('en-US').format(num)

// Validation constants from config
const TOTAL_OPTION_POOL = config.totalOptionPool
const EXPECTED_TOTAL_SHARES = config.expectedTotalShares

// Tab Button Component
function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  )
}

// Alert Component
function Alert({ type, message, onClose }) {
  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800'
  }
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle
  }
  const Icon = icons[type]
  
  return (
    <div className={`flex items-center gap-3 p-4 rounded-lg border ${styles[type]}`}>
      <Icon className="w-5 h-5" />
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="hover:opacity-70">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

// Common Stock Form
function CommonStockForm({ data, onChange }) {
  const [editingId, setEditingId] = useState(null)
  const [newEntry, setNewEntry] = useState({
    stockholder: '',
    shares: '',
    date_issued: '',
    consideration: '',
    price_per_share: '0.01875',
    voting_pct: '',
    notes: ''
  })

  const handleAdd = () => {
    if (!newEntry.stockholder || !newEntry.shares) return
    
    const entry = {
      id: Math.max(0, ...data.map(d => d.id)) + 1,
      stockholder: newEntry.stockholder,
      shares: parseInt(newEntry.shares),
      date_issued: newEntry.date_issued,
      consideration: parseFloat(newEntry.consideration) || 0,
      price_per_share: parseFloat(newEntry.price_per_share) || 0.01875,
      voting_pct: newEntry.voting_pct ? parseFloat(newEntry.voting_pct) : null,
      notes: newEntry.notes || null
    }
    
    onChange([...data, entry])
    setNewEntry({
      stockholder: '',
      shares: '',
      date_issued: '',
      consideration: '',
      price_per_share: '0.01875',
      voting_pct: '',
      notes: ''
    })
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      onChange(data.filter(d => d.id !== id))
    }
  }

  const totalShares = data.reduce((sum, s) => sum + s.shares, 0)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Common Stock</h3>
        <div className="text-sm text-gray-600">
          Total: <span className="font-semibold">{formatNumber(totalShares)}</span> shares
        </div>
      </div>

      {/* Existing entries */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-2 px-3 font-medium text-gray-600">Stockholder</th>
              <th className="text-right py-2 px-3 font-medium text-gray-600">Shares</th>
              <th className="text-right py-2 px-3 font-medium text-gray-600">Consideration</th>
              <th className="text-right py-2 px-3 font-medium text-gray-600">Price/Share</th>
              <th className="text-right py-2 px-3 font-medium text-gray-600">Voting %</th>
              <th className="text-left py-2 px-3 font-medium text-gray-600">Date</th>
              <th className="text-center py-2 px-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((entry) => (
              <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-3">{entry.stockholder}</td>
                <td className="py-2 px-3 text-right">{formatNumber(entry.shares)}</td>
                <td className="py-2 px-3 text-right">{formatCurrency(entry.consideration)}</td>
                <td className="py-2 px-3 text-right">${entry.price_per_share}</td>
                <td className="py-2 px-3 text-right">{entry.voting_pct ? `${entry.voting_pct}%` : '—'}</td>
                <td className="py-2 px-3">{entry.date_issued}</td>
                <td className="py-2 px-3 text-center">
                  <button 
                    onClick={() => handleDelete(entry.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add new entry */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">Add New Entry</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Stockholder name"
            value={newEntry.stockholder}
            onChange={(e) => setNewEntry({...newEntry, stockholder: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Shares"
            value={newEntry.shares}
            onChange={(e) => setNewEntry({...newEntry, shares: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Consideration ($)"
            value={newEntry.consideration}
            onChange={(e) => setNewEntry({...newEntry, consideration: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Price/Share"
            value={newEntry.price_per_share}
            onChange={(e) => setNewEntry({...newEntry, price_per_share: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Voting % (optional)"
            value={newEntry.voting_pct}
            onChange={(e) => setNewEntry({...newEntry, voting_pct: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="date"
            value={newEntry.date_issued}
            onChange={(e) => setNewEntry({...newEntry, date_issued: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Notes (optional)"
            value={newEntry.notes}
            onChange={(e) => setNewEntry({...newEntry, notes: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

// Preferred Stock Form
function PreferredStockForm({ data, onChange }) {
  const [newEntry, setNewEntry] = useState({
    investor: '',
    principal: '',
    date_invested: '',
    valuation_round: '$3M CTAN T2',
    shares_converted: '',
    accrued_interest: '',
    notes: ''
  })

  const rounds = [...new Set(data.map(d => d.valuation_round))]

  const handleAdd = () => {
    if (!newEntry.investor || !newEntry.principal) return
    
    const entry = {
      id: Math.max(0, ...data.map(d => d.id)) + 1,
      investor: newEntry.investor,
      principal: parseFloat(newEntry.principal),
      date_invested: newEntry.date_invested,
      valuation_round: newEntry.valuation_round,
      shares_converted: parseInt(newEntry.shares_converted) || null,
      accrued_interest: parseFloat(newEntry.accrued_interest) || null,
      notes: newEntry.notes || null
    }
    
    onChange([...data, entry])
    setNewEntry({
      investor: '',
      principal: '',
      date_invested: '',
      valuation_round: newEntry.valuation_round,
      shares_converted: '',
      accrued_interest: '',
      notes: ''
    })
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      onChange(data.filter(d => d.id !== id))
    }
  }

  const totalPrincipal = data.reduce((sum, s) => sum + s.principal, 0)
  const totalShares = data.reduce((sum, s) => sum + (s.shares_converted || 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Preferred Stock / Convertible Debt</h3>
        <div className="text-sm text-gray-600">
          Total: <span className="font-semibold">{formatCurrency(totalPrincipal)}</span> → 
          <span className="font-semibold ml-1">{formatNumber(totalShares)}</span> shares
        </div>
      </div>

      {/* Group by round */}
      {rounds.map(round => {
        const roundInvestors = data.filter(d => d.valuation_round === round)
        const roundTotal = roundInvestors.reduce((s, i) => s + i.principal, 0)
        
        return (
          <div key={round} className="border rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 font-medium text-gray-700">
              {round} ({formatCurrency(roundTotal)})
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 font-medium text-gray-600">Investor</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">Principal</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">Interest</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">Shares</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-600">Date</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roundInvestors.map((entry) => (
                  <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-3">{entry.investor}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(entry.principal)}</td>
                    <td className="py-2 px-3 text-right">
                      {entry.accrued_interest ? formatCurrency(entry.accrued_interest) : '—'}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {entry.shares_converted ? formatNumber(entry.shares_converted) : '—'}
                    </td>
                    <td className="py-2 px-3">{entry.date_invested}</td>
                    <td className="py-2 px-3 text-center">
                      <button 
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}

      {/* Add new entry */}
      <div className="bg-green-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">Add New Investor</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Investor name"
            value={newEntry.investor}
            onChange={(e) => setNewEntry({...newEntry, investor: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Principal ($)"
            value={newEntry.principal}
            onChange={(e) => setNewEntry({...newEntry, principal: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <select
            value={newEntry.valuation_round}
            onChange={(e) => setNewEntry({...newEntry, valuation_round: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          >
            {rounds.map(r => <option key={r} value={r}>{r}</option>)}
            <option value="__new__">+ New Round...</option>
          </select>
          <input
            type="date"
            value={newEntry.date_invested}
            onChange={(e) => setNewEntry({...newEntry, date_invested: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Accrued Interest ($)"
            value={newEntry.accrued_interest}
            onChange={(e) => setNewEntry({...newEntry, accrued_interest: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Shares Converted"
            value={newEntry.shares_converted}
            onChange={(e) => setNewEntry({...newEntry, shares_converted: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Notes (optional)"
            value={newEntry.notes}
            onChange={(e) => setNewEntry({...newEntry, notes: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

// Option Grants Form
function OptionGrantsForm({ data, onChange }) {
  const [newEntry, setNewEntry] = useState({
    grant_date: '',
    grant_name: '',
    stockholder: '',
    new_options: '',
    total_options_after: '',
    price_per_share: '',
    notes: ''
  })

  const grants = [...new Set(data.map(d => d.grant_name))]

  const handleAdd = () => {
    if (!newEntry.stockholder || !newEntry.new_options) return
    
    const entry = {
      id: Math.max(0, ...data.map(d => d.id)) + 1,
      grant_date: newEntry.grant_date,
      grant_name: newEntry.grant_name || `${newEntry.grant_date} Grant`,
      stockholder: newEntry.stockholder,
      new_options: parseInt(newEntry.new_options),
      total_options_after: parseInt(newEntry.total_options_after) || null,
      price_per_share: parseFloat(newEntry.price_per_share) || null,
      notes: newEntry.notes || null
    }
    
    onChange([...data, entry])
    setNewEntry({
      grant_date: '',
      grant_name: newEntry.grant_name,
      stockholder: '',
      new_options: '',
      total_options_after: '',
      price_per_share: '',
      notes: ''
    })
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      onChange(data.filter(d => d.id !== id))
    }
  }

  const totalOptions = data.reduce((sum, g) => sum + g.new_options, 0)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Option Grants</h3>
        <div className="text-sm text-gray-600">
          Total Granted: <span className="font-semibold">{formatNumber(totalOptions)}</span>
          <span className="ml-2 text-gray-400">/ {formatNumber(TOTAL_OPTION_POOL)} pool</span>
        </div>
      </div>

      {/* Group by grant */}
      {grants.map(grantName => {
        const grantEntries = data.filter(d => d.grant_name === grantName)
        const grantTotal = grantEntries.reduce((s, g) => s + g.new_options, 0)
        const grantDate = grantEntries[0]?.grant_date
        
        return (
          <div key={grantName} className="border rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 font-medium text-gray-700">
              {grantName} ({formatNumber(grantTotal)} options)
              <span className="text-gray-500 text-sm ml-2">{grantDate}</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 font-medium text-gray-600">Stockholder</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">New Options</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">Total After</th>
                  <th className="text-center py-2 px-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {grantEntries.map((entry) => (
                  <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-3">{entry.stockholder}</td>
                    <td className="py-2 px-3 text-right">{formatNumber(entry.new_options)}</td>
                    <td className="py-2 px-3 text-right">
                      {entry.total_options_after ? formatNumber(entry.total_options_after) : '—'}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button 
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}

      {/* Add new entry */}
      <div className="bg-purple-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-800 mb-3">Add New Option Grant</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Stockholder"
            value={newEntry.stockholder}
            onChange={(e) => setNewEntry({...newEntry, stockholder: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="New Options"
            value={newEntry.new_options}
            onChange={(e) => setNewEntry({...newEntry, new_options: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            placeholder="Total After (optional)"
            value={newEntry.total_options_after}
            onChange={(e) => setNewEntry({...newEntry, total_options_after: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="date"
            value={newEntry.grant_date}
            onChange={(e) => setNewEntry({...newEntry, grant_date: e.target.value})}
            className="px-3 py-2 border rounded-lg"
          />
          <input
            type="text"
            placeholder="Grant Name (e.g., 'March 2024 Grant')"
            value={newEntry.grant_name}
            onChange={(e) => setNewEntry({...newEntry, grant_name: e.target.value})}
            className="px-3 py-2 border rounded-lg col-span-2"
          />
          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

// Main Admin Panel Component
export default function AdminPanel({ initialData, onSave, onClose }) {
  const [data, setData] = useState(JSON.parse(JSON.stringify(initialData)))
  const [activeTab, setActiveTab] = useState('common')
  const [alert, setAlert] = useState(null)
  const [hasChanges, setHasChanges] = useState(false)

  // Lock body scroll when admin panel is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [])

  const handleDataChange = (section, newData) => {
    setData(prev => ({ ...prev, [section]: newData }))
    setHasChanges(true)
  }

  const handleSave = () => {
    // Validate totals
    const totalShares = data.ownership_summary.reduce((s, o) => s + o.total_shares, 0)
    
    if (Math.abs(totalShares - EXPECTED_TOTAL_SHARES) > 100) {
      setAlert({
        type: 'warning',
        message: `Total shares (${formatNumber(totalShares)}) differs from expected (${formatNumber(EXPECTED_TOTAL_SHARES)}). Please verify.`
      })
    }
    
    onSave(data)
    setHasChanges(false)
    setAlert({ type: 'success', message: 'Changes saved successfully!' })
    setTimeout(() => setAlert(null), 3000)
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `captable-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result)
        setData(imported)
        setHasChanges(true)
        setAlert({ type: 'success', message: 'Data imported successfully!' })
      } catch (err) {
        setAlert({ type: 'error', message: 'Invalid JSON file' })
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-auto">
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm border p-4 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings className="w-6 h-6 text-gray-600" />
                <h2 className="text-xl font-bold text-gray-900">Cap Table Admin</h2>
                {hasChanges && (
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                    Unsaved changes
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">Import</span>
                  <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                </label>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  <Download className="w-4 h-4" />
                  <span className="text-sm">Export</span>
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Save className="w-4 h-4" />
                  <span className="text-sm">Save</span>
                </button>
                <button
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Alert */}
          {alert && (
            <div className="mb-4">
              <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            <TabButton 
              active={activeTab === 'common'} 
              onClick={() => setActiveTab('common')}
              icon={Users}
              label="Common Stock"
            />
            <TabButton 
              active={activeTab === 'preferred'} 
              onClick={() => setActiveTab('preferred')}
              icon={DollarSign}
              label="Preferred Stock"
            />
            <TabButton 
              active={activeTab === 'options'} 
              onClick={() => setActiveTab('options')}
              icon={TrendingUp}
              label="Option Grants"
            />
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            {activeTab === 'common' && (
              <CommonStockForm 
                data={data.common_stock} 
                onChange={(newData) => handleDataChange('common_stock', newData)} 
              />
            )}
            {activeTab === 'preferred' && (
              <PreferredStockForm 
                data={data.preferred_stock} 
                onChange={(newData) => handleDataChange('preferred_stock', newData)} 
              />
            )}
            {activeTab === 'options' && (
              <OptionGrantsForm 
                data={data.option_grants} 
                onChange={(newData) => handleDataChange('option_grants', newData)} 
              />
            )}
          </div>

          {/* Validation Summary */}
          <div className="mt-4 bg-white rounded-xl shadow-sm border p-4">
            <h4 className="font-medium text-gray-800 mb-2">Validation Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Common Shares:</span>
                <span className="ml-2 font-semibold">
                  {formatNumber(data.common_stock.reduce((s, c) => s + c.shares, 0))}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Preferred Shares:</span>
                <span className="ml-2 font-semibold">
                  {formatNumber(data.preferred_stock.reduce((s, p) => s + (p.shares_converted || 0), 0))}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Options Granted:</span>
                <span className="ml-2 font-semibold">
                  {formatNumber(data.option_grants.reduce((s, g) => s + g.new_options, 0))}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Ownership Total:</span>
                <span className="ml-2 font-semibold">
                  {formatNumber(data.ownership_summary.reduce((s, o) => s + o.total_shares, 0))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
