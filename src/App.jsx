import { useState, useRef, useEffect } from 'react'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area
} from 'recharts'
import { 
  Users, DollarSign, TrendingUp, Shield, ChevronDown, ChevronRight,
  Building2, Calendar, Percent, Download, Search, Calculator, History,
  Plus, Minus, RefreshCw, Settings
} from 'lucide-react'
// html2canvas removed - doesn't support oklch colors from Tailwind v4
import jsPDF from 'jspdf'
import AdminPanel from './components/AdminPanel'
import config from './config'

// Dynamic JSON import based on env var
const dataModules = import.meta.glob('./data/*.json', { eager: true })
const dataFile = import.meta.env.VITE_DATA_FILE || 'captable.json'
const captableData = dataModules[`./data/${dataFile}`]?.default || dataModules['./data/captable.json']?.default

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

function formatNumber(num) {
  return new Intl.NumberFormat('en-US').format(num)
}

// PDF Export Function - generates a professional PDF report with tables and charts
async function exportToPDF(data, chartRefs, filename = 'captable.pdf') {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  })
  
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 15
  const contentWidth = pageWidth - (margin * 2)
  let y = 20
  let pageNum = 1
  let totalPages = 4 // Will be updated
  
  // Load logo image
  const loadImage = (src) => {
    return new Promise((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = () => resolve(null)
      img.src = src
    })
  }
  
  // Helper functions  
  const newPage = () => {
    pdf.addPage()
    pageNum++
    y = 20
  }
  
  const checkPageBreak = (needed = 20) => {
    if (y + needed > 270) {
      newPage()
    }
  }
  
  const addTitle = (text) => {
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(31, 41, 55)
    pdf.text(text, pageWidth / 2, y, { align: 'center' })
    y += 8
  }
  
  const addSubtitle = (text) => {
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(107, 114, 128)
    pdf.text(text, pageWidth / 2, y, { align: 'center' })
    y += 5
  }
  
  const addSection = (text) => {
    checkPageBreak(15)
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(59, 130, 246)
    pdf.text(text, margin, y)
    // Underline
    pdf.setDrawColor(59, 130, 246)
    pdf.setLineWidth(0.5)
    pdf.line(margin, y + 1, margin + pdf.getTextWidth(text), y + 1)
    pdf.setTextColor(0, 0, 0)
    y += 10
  }
  
  const addTable = (headers, rows, colWidths) => {
    const rowHeight = 7
    const headerHeight = 8
    
    // Check if table fits, otherwise new page
    checkPageBreak(headerHeight + (rows.length * rowHeight) + 10)
    
    // Header background
    pdf.setFillColor(243, 244, 246)
    pdf.rect(margin, y - 5, contentWidth, headerHeight, 'F')
    
    // Header text
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(75, 85, 99)
    let x = margin + 2
    headers.forEach((header, i) => {
      pdf.text(header, x, y)
      x += colWidths[i]
    })
    y += headerHeight
    
    // Rows
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(31, 41, 55)
    rows.forEach((row, rowIndex) => {
      checkPageBreak(rowHeight)
      
      // Alternating row background
      if (rowIndex % 2 === 1) {
        pdf.setFillColor(249, 250, 251)
        pdf.rect(margin, y - 5, contentWidth, rowHeight, 'F')
      }
      
      x = margin + 2
      row.forEach((cell, i) => {
        const cellText = String(cell).substring(0, 35) // Truncate long text
        pdf.text(cellText, x, y)
        x += colWidths[i]
      })
      y += rowHeight
    })
    y += 5
  }
  
  // === PAGE 1: Title ===
  
  // Load and add logo from config
  if (config.logoPath) {
    try {
      const logoData = await loadImage(config.logoPath)
      if (logoData) {
        // Add circular logo - 20mm diameter centered
        pdf.addImage(logoData, 'PNG', pageWidth/2 - 10, y - 5, 20, 20)
        y += 22
      }
    } catch (e) {
      // Fallback to text if image fails
      pdf.setFillColor(249, 115, 22)
      pdf.circle(pageWidth/2, y + 5, 10, 'F')
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'bold')
      pdf.setTextColor(255, 255, 255)
      pdf.text('CT', pageWidth / 2, y + 7, { align: 'center' })
      pdf.setTextColor(0, 0, 0)
      y += 22
    }
  }
  
  addTitle('Capitalization Table Report')
  addSubtitle(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`)
  y += 10
  
  // Summary Stats
  addSection('Summary Statistics')
  addTable(
    ['Metric', 'Value'],
    [
      ['Total Capital Raised', formatCurrency(data.metadata.total_capital_raised)],
      ['Total Shares (Fully Diluted)', formatNumber(data.ownership_summary.reduce((s, o) => s + o.total_shares, 0))],
      ['Number of Investors', String(data.preferred_stock.length + data.common_stock.length)],
      ['Current Valuation', `${formatCurrency(config.currentValuation)} (Pre-money)`],
      ['Price Per Share', `$${config.pricePerShare}`],
    ],
    [90, 90]
  )
  
  // Common Stock Table
  addSection('Common Stock')
  addTable(
    ['Stockholder', 'Shares', 'Consideration', 'Voting %'],
    data.common_stock.map(s => [
      s.stockholder,
      formatNumber(s.shares),
      formatCurrency(s.consideration),
      s.voting_pct ? `${s.voting_pct}%` : '—'
    ]),
    [50, 40, 45, 30]
  )
  
  // === PAGE 2: Ownership & Capital ===
  newPage()
  
  // Ownership Summary Table
  addSection('Ownership Summary (Fully Diluted)')
  addTable(
    ['Stockholder', 'Common', 'Preferred', 'Options', 'Total', 'Own %'],
    data.ownership_summary
      .filter(o => o.total_shares > 0)
      .map(o => [
        o.stockholder.substring(0, 20),
        formatNumber(o.common_shares),
        formatNumber(o.preferred_shares),
        formatNumber(o.options),
        formatNumber(o.total_shares),
        `${o.ownership_pct}%`
      ]),
    [35, 25, 25, 25, 30, 20]
  )
  
  // Capital Raised Table
  addSection('Capital Raised by Round')
  addTable(
    ['Round', 'Amount Raised', 'Date Range', 'Valuation'],
    data.capital_summary.map(r => [
      r.round_name,
      formatCurrency(r.total_raised),
      r.date_range || 'N/A',
      formatCurrency(r.valuation)
    ]),
    [55, 40, 40, 40]
  )
  
  // === PAGE 3: Charts ===
  newPage()
  addSection('Ownership Distribution')
  
  // Draw pie chart using multiple small segments for smooth arcs
  const pieData = data.ownership_summary.filter(o => o.ownership_pct > 0.5)
  const pieColors = [[59,130,246], [16,185,129], [245,158,11], [239,68,68], [139,92,246], [236,72,153], [6,182,212], [132,204,22]]
  const centerX = pageWidth / 2
  const centerY = y + 50
  const radius = 40
  
  let startAngle = -Math.PI / 2 // Start from top
  pieData.forEach((item, i) => {
    const sweepAngle = (item.ownership_pct / 100) * 2 * Math.PI
    const endAngle = startAngle + sweepAngle
    
    pdf.setFillColor(...pieColors[i % pieColors.length])
    
    // Draw pie slice as many small triangles for smooth arc
    const segments = Math.max(Math.ceil(sweepAngle * 20), 3)
    const angleStep = sweepAngle / segments
    
    for (let j = 0; j < segments; j++) {
      const a1 = startAngle + (j * angleStep)
      const a2 = startAngle + ((j + 1) * angleStep)
      
      const x1 = centerX + radius * Math.cos(a1)
      const y1 = centerY + radius * Math.sin(a1)
      const x2 = centerX + radius * Math.cos(a2)
      const y2 = centerY + radius * Math.sin(a2)
      
      pdf.triangle(centerX, centerY, x1, y1, x2, y2, 'F')
    }
    
    startAngle = endAngle
  })
  
  // Draw center circle for donut effect
  pdf.setFillColor(255, 255, 255)
  pdf.circle(centerX, centerY, 20, 'F')
  
  // Center text
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(31, 41, 55)
  pdf.text('Ownership', centerX, centerY - 2, { align: 'center' })
  pdf.setFontSize(8)
  pdf.setFont('helvetica', 'normal')
  pdf.text('Fully Diluted', centerX, centerY + 4, { align: 'center' })
  
  // Legend - two columns with proper spacing
  let legendY = y + 100
  const legendCol1X = margin
  const legendCol2X = pageWidth / 2 + 5
  const legendRowHeight = 8
  pdf.setFontSize(9)
  
  // Split into two columns - first half left, second half right
  const halfCount = Math.ceil(pieData.length / 2)
  
  pieData.forEach((item, i) => {
    const isLeftColumn = i < halfCount
    const colX = isLeftColumn ? legendCol1X : legendCol2X
    const rowIndex = isLeftColumn ? i : i - halfCount
    const rowY = legendY + (rowIndex * legendRowHeight)
    
    pdf.setFillColor(...pieColors[i % pieColors.length])
    pdf.rect(colX, rowY - 3, 5, 5, 'F')
    pdf.setTextColor(31, 41, 55)
    pdf.setFont('helvetica', 'normal')
    const label = `${item.stockholder.substring(0, 16)}: ${item.ownership_pct}%`
    pdf.text(label, colX + 8, rowY)
  })
  
  y = legendY + (halfCount * legendRowHeight) + 10
  
  // Capital bar chart
  addSection('Capital Raised by Round')
  const barData = data.capital_summary
  const maxAmount = Math.max(...barData.map(r => r.total_raised))
  const barHeight = 12
  const barMaxWidth = 100
  
  barData.forEach((round, i) => {
    checkPageBreak(barHeight + 5)
    const barWidth = (round.total_raised / maxAmount) * barMaxWidth
    
    // Label
    pdf.setFontSize(8)
    pdf.setTextColor(75, 85, 99)
    const label = round.round_name.replace('$', '').substring(0, 15)
    pdf.text(label, margin, y + 3)
    
    // Bar
    pdf.setFillColor(59, 130, 246)
    pdf.roundedRect(margin + 45, y - 2, barWidth, barHeight - 2, 1, 1, 'F')
    
    // Value
    pdf.setTextColor(31, 41, 55)
    pdf.text(formatCurrency(round.total_raised), margin + 50 + barWidth, y + 3)
    
    y += barHeight + 2
  })
  
  // === PAGE 4: Investors ===
  newPage()
  addSection('Preferred Stock / Convertible Debt Investors')
  
  const groupedByRound = data.preferred_stock.reduce((acc, inv) => {
    if (!acc[inv.valuation_round]) acc[inv.valuation_round] = []
    acc[inv.valuation_round].push(inv)
    return acc
  }, {})
  
  Object.entries(groupedByRound).forEach(([round, investors]) => {
    checkPageBreak(10 + investors.length * 6)
    
    // Round header
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(59, 130, 246)
    const roundTotal = investors.reduce((s, i) => s + i.principal, 0)
    pdf.text(`${round} (${formatCurrency(roundTotal)})`, margin, y)
    y += 6
    
    // Column headers for this round
    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(107, 114, 128)
    pdf.text('Investor', margin + 5, y)
    pdf.text('Principal', margin + 85, y)
    pdf.text('Interest', margin + 110, y)
    pdf.text('Shares', margin + 140, y)
    y += 4
    
    // Investors
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(31, 41, 55)
    
    investors.forEach(inv => {
      checkPageBreak(6)
      pdf.text(inv.investor.substring(0, 40), margin + 5, y)
      pdf.text(formatCurrency(inv.principal), margin + 85, y)
      pdf.text(inv.accrued_interest ? formatCurrency(inv.accrued_interest) : '—', margin + 110, y)
      pdf.text(inv.shares_converted ? formatNumber(inv.shares_converted) : '—', margin + 140, y)
      y += 5
    })
    y += 5
  })
  
  // Add page numbers to all pages
  const totalPagesNum = pdf.internal.getNumberOfPages()
  for (let i = 1; i <= totalPagesNum; i++) {
    pdf.setPage(i)
    pdf.setFontSize(8)
    pdf.setTextColor(128, 128, 128)
    pdf.text(`Page ${i} of ${totalPagesNum}`, pageWidth / 2, pageHeight - 10, { align: 'center' })
    pdf.text(`${config.companyName} - Confidential`, pageWidth - margin, pageHeight - 10, { align: 'right' })
  }
  
  pdf.save(filename)
}

// Historical Timeline Data (from JSON timeline array)
function getHistoricalData() {
  // Return timeline from JSON data, or empty array if not present
  return captableData.timeline || []
}

// Dilution Calculator Component
function DilutionCalculator() {
  const [newShares, setNewShares] = useState(1000000)
  const [newInvestment, setNewInvestment] = useState(500000)
  const [showResults, setShowResults] = useState(false)
  
  const currentTotalShares = captableData.ownership_summary.reduce((sum, o) => sum + o.total_shares, 0)
  const primaryOwner = captableData.ownership_summary.find(o => o.stockholder === config.primaryOwnerName)
  const primaryOwnerShares = primaryOwner?.total_shares || 0
  
  const newTotalShares = currentTotalShares + newShares
  const newOwnershipPct = (primaryOwnerShares / newTotalShares) * 100
  const dilution = (primaryOwner?.ownership_pct || 0) - newOwnershipPct
  const impliedValuation = (newInvestment / newShares) * currentTotalShares
  const postMoneyValuation = impliedValuation + newInvestment
  
  const meetsMinOwnership = newOwnershipPct >= config.primaryOwnerMinOwnership
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <Calculator className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg font-semibold text-gray-900">Dilution Calculator</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Shares to Issue
            </label>
            <input
              type="number"
              value={newShares}
              onChange={(e) => setNewShares(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Investment Amount ($)
            </label>
            <input
              type="number"
              value={newInvestment}
              onChange={(e) => setNewInvestment(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowResults(true)}
            className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
          >
            <Calculator className="w-4 h-4" />
            Calculate Impact
          </button>
        </div>
        
        {showResults && (
          <div className="space-y-3 bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Results</h4>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Current Total Shares:</span>
              <span className="font-medium">{formatNumber(currentTotalShares)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">New Total Shares:</span>
              <span className="font-medium">{formatNumber(newTotalShares)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Price Per Share:</span>
              <span className="font-medium">${(newInvestment / newShares).toFixed(4)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Pre-Money Valuation:</span>
              <span className="font-medium">{formatCurrency(impliedValuation)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Post-Money Valuation:</span>
              <span className="font-medium">{formatCurrency(postMoneyValuation)}</span>
            </div>
            <hr className="my-2" />
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{config.primaryOwnerName} Current:</span>
              <span className="font-medium">{primaryOwner?.ownership_pct || 0}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{config.primaryOwnerName} After:</span>
              <span className={`font-bold ${meetsMinOwnership ? 'text-green-600' : 'text-red-600'}`}>
                {newOwnershipPct.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Dilution:</span>
              <span className="font-medium text-amber-600">-{dilution.toFixed(2)}%</span>
            </div>
            <div className={`mt-3 p-2 rounded text-center text-sm font-medium ${meetsMinOwnership ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {meetsMinOwnership ? `✓ Still meets minimum (≥${config.primaryOwnerMinOwnership}%)` : `✗ Would lose majority status (<${config.primaryOwnerMinOwnership}%)`}
            </div>
          </div>
        )}
      </div>
      
      {/* Quick scenarios */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Scenarios</h4>
        <div className="flex flex-wrap gap-2">
          {[
            { shares: 500000, investment: 250000, label: '$250K @ $0.50' },
            { shares: 1000000, investment: 500000, label: '$500K @ $0.50' },
            { shares: 2000000, investment: 1000000, label: '$1M @ $0.50' },
            { shares: 5000000, investment: 2500000, label: '$2.5M @ $0.50' },
          ].map((scenario, i) => (
            <button
              key={i}
              onClick={() => {
                setNewShares(scenario.shares)
                setNewInvestment(scenario.investment)
                setShowResults(true)
              }}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
            >
              {scenario.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Historical Timeline Component
function OwnershipTimeline() {
  const data = getHistoricalData()
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <History className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Ownership Timeline</h3>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="ownershipGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis 
            domain={[40, 85]} 
            tick={{ fontSize: 12 }} 
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip 
            formatter={(value, name) => [`${value}%`, `${config.primaryOwnerName}'s Ownership`]}
            labelFormatter={(label) => `Year: ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="ownershipPct" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fill="url(#ownershipGradient)"
          />
          {/* 51% threshold line */}
          <Line 
            type="monotone" 
            dataKey={() => 51} 
            stroke="#ef4444" 
            strokeDasharray="5 5" 
            strokeWidth={2}
            dot={false}
            name="SDVOSB Threshold"
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <span className="text-gray-600">{config.primaryOwnerName} Ownership</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-red-500"></div>
          <span className="text-gray-600">{config.primaryOwnerMinOwnership}% Threshold</span>
        </div>
      </div>
    </div>
  )
}

// Investor Search Component
function InvestorSearch() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRound, setFilterRound] = useState('all')
  
  const allInvestors = [
    ...captableData.common_stock.map(s => ({ ...s, type: 'Common Stock', round: 'Founding' })),
    ...captableData.preferred_stock.map(s => ({ 
      ...s, 
      type: 'Preferred', 
      stockholder: s.investor,
      consideration: s.principal,
      round: s.valuation_round 
    })),
  ]
  
  const rounds = ['all', ...new Set(captableData.preferred_stock.map(p => p.valuation_round))]
  
  const filtered = allInvestors.filter(inv => {
    const matchesSearch = (inv.stockholder || inv.investor || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRound = filterRound === 'all' || inv.round === filterRound
    return matchesSearch && matchesRound
  })
  
  const totalFiltered = filtered.reduce((sum, inv) => sum + (inv.consideration || inv.principal || 0), 0)
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Search className="w-6 h-6 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-900">Search Investors</h3>
      </div>
      
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterRound}
          onChange={(e) => setFilterRound(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="all">All Rounds</option>
          <option value="Founding">Founding</option>
          {rounds.filter(r => r !== 'all').map(round => (
            <option key={round} value={round}>{round}</option>
          ))}
        </select>
      </div>
      
      <div className="text-sm text-gray-500 mb-3">
        Showing {filtered.length} investors • Total: {formatCurrency(totalFiltered)}
      </div>
      
      <div className="max-h-64 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2 font-medium text-gray-600">Name</th>
              <th className="text-left py-2 px-2 font-medium text-gray-600">Type</th>
              <th className="text-left py-2 px-2 font-medium text-gray-600">Round</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-2 text-gray-900">{inv.stockholder || inv.investor}</td>
                <td className="py-2 px-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    inv.type === 'Common Stock' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {inv.type}
                  </span>
                </td>
                <td className="py-2 px-2 text-gray-500 text-xs">{inv.round}</td>
                <td className="py-2 px-2 text-right text-gray-700">
                  {formatCurrency(inv.consideration || inv.principal || 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, title, value, subtitle, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
  }
  
  return (
    <div className={`rounded-xl border p-6 ${colorClasses[color]}`}>
      <div className="flex items-center gap-3 mb-2">
        <Icon className="w-5 h-5" />
        <span className="text-sm font-medium opacity-80">{title}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-sm opacity-70 mt-1">{subtitle}</div>}
    </div>
  )
}

function OwnershipChart() {
  const ownershipData = captableData.ownership_summary
    .filter(o => o.ownership_pct > 0 && o.stockholder !== 'Unissued Options')
    .map(o => ({
      name: o.stockholder,
      value: o.ownership_pct,
      shares: o.total_shares
    }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Ownership Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={ownershipData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            label={({ name, value }) => `${name.split(' ')[0]} ${value.toFixed(1)}%`}
            labelLine={false}
          >
            {ownershipData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value, name, props) => [
              `${value.toFixed(1)}% (${formatNumber(props.payload.shares)} shares)`,
              props.payload.name
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

function CapitalRaisedChart() {
  const capitalData = captableData.capital_summary.map(c => ({
    name: c.round_name.replace('$', '').replace(' Valuation', '').replace(' Tranche', ' T'),
    amount: c.total_raised / 1000,
    valuation: c.valuation / 1000000
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Capital Raised by Round ($K)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={capitalData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [`$${value}K`, 'Raised']} />
          <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function CollapsibleSection({ title, icon: Icon, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-gray-600" />
          <span className="font-semibold text-gray-900">{title}</span>
        </div>
        {isOpen ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
      </button>
      {isOpen && <div className="px-6 pb-6 border-t border-gray-100">{children}</div>}
    </div>
  )
}

function CommonStockTable() {
  return (
    <div className="overflow-x-auto mt-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-2 font-medium text-gray-600">Stockholder</th>
            <th className="text-right py-3 px-2 font-medium text-gray-600">Shares</th>
            <th className="text-right py-3 px-2 font-medium text-gray-600">Consideration</th>
            <th className="text-right py-3 px-2 font-medium text-gray-600">Price/Share</th>
            <th className="text-right py-3 px-2 font-medium text-gray-600">Voting %</th>
          </tr>
        </thead>
        <tbody>
          {captableData.common_stock.map((stock, i) => (
            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-2 font-medium text-gray-900">{stock.stockholder}</td>
              <td className="py-3 px-2 text-right text-gray-700">{formatNumber(stock.shares)}</td>
              <td className="py-3 px-2 text-right text-gray-700">{formatCurrency(stock.consideration)}</td>
              <td className="py-3 px-2 text-right text-gray-700">${stock.price_per_share}</td>
              <td className="py-3 px-2 text-right text-gray-700">{stock.voting_pct}%</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-gray-50 font-semibold">
            <td className="py-3 px-2">Total</td>
            <td className="py-3 px-2 text-right">{formatNumber(captableData.common_stock.reduce((sum, s) => sum + s.shares, 0))}</td>
            <td className="py-3 px-2 text-right">{formatCurrency(captableData.common_stock.reduce((sum, s) => sum + s.consideration, 0))}</td>
            <td className="py-3 px-2 text-right">—</td>
            <td className="py-3 px-2 text-right">100%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function PreferredStockTable() {
  const groupedByRound = captableData.preferred_stock.reduce((acc, inv) => {
    const round = inv.valuation_round
    if (!acc[round]) acc[round] = []
    acc[round].push(inv)
    return acc
  }, {})

  return (
    <div className="mt-4 space-y-6">
      {Object.entries(groupedByRound).map(([round, investors]) => (
        <div key={round}>
          <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            {round}
            <span className="text-gray-500 font-normal">
              ({formatCurrency(investors.reduce((sum, i) => sum + i.principal, 0))})
            </span>
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-2 font-medium text-gray-600">Investor</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">Principal</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">Accrued Interest</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">Total</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">Shares</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody>
                {investors.map((inv, i) => (
                  <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-2 text-gray-900">{inv.investor}</td>
                    <td className="py-2 px-2 text-right text-gray-700">{formatCurrency(inv.principal)}</td>
                    <td className="py-2 px-2 text-right text-gray-700">{inv.accrued_interest ? formatCurrency(inv.accrued_interest) : '—'}</td>
                    <td className="py-2 px-2 text-right text-gray-700">{formatCurrency(inv.principal + (inv.accrued_interest || 0))}</td>
                    <td className="py-2 px-2 text-right text-gray-700">{inv.shares_converted ? formatNumber(inv.shares_converted) : '—'}</td>
                    <td className="py-2 px-2 text-gray-500">{inv.date_invested}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

function OptionGrantsTable() {
  const groupedByGrant = captableData.option_grants.reduce((acc, grant) => {
    const name = grant.grant_name
    if (!acc[name]) acc[name] = { date: grant.grant_date, grants: [] }
    acc[name].grants.push(grant)
    return acc
  }, {})

  return (
    <div className="mt-4 space-y-6">
      {Object.entries(groupedByGrant).map(([grantName, { date, grants }]) => (
        <div key={grantName}>
          <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            {grantName}
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-2 font-medium text-gray-600">Stockholder</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">New Options</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">Total After</th>
                </tr>
              </thead>
              <tbody>
                {grants.map((grant, i) => (
                  <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 px-2 text-gray-900">{grant.stockholder}</td>
                    <td className="py-2 px-2 text-right text-gray-700">{formatNumber(grant.new_options)}</td>
                    <td className="py-2 px-2 text-right text-gray-700">
                      {grant.total_options_after ? formatNumber(grant.total_options_after) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

function SDVOSBStatus() {
  const primaryOwner = captableData.ownership_summary.find(o => o.stockholder === config.primaryOwnerName)
  const minOwnership = config.primaryOwnerMinOwnership
  const ownershipMet = (primaryOwner?.ownership_pct || 0) >= minOwnership
  const votingMet = (primaryOwner?.voting_pct || 0) >= minOwnership

  return (
    <div className="bg-linear-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="w-6 h-6 text-green-600" />
        <h3 className="text-lg font-semibold text-green-900">Majority Ownership Status</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`rounded-lg p-4 ${ownershipMet ? 'bg-green-100' : 'bg-red-100'}`}>
          <div className="text-sm font-medium text-gray-600 mb-1">Ownership Requirement</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">{primaryOwner?.ownership_pct || 0}%</span>
            <span className={`text-sm font-medium ${ownershipMet ? 'text-green-600' : 'text-red-600'}`}>
              {ownershipMet ? `✓ ≥${minOwnership}%` : `✗ <${minOwnership}%`}
            </span>
          </div>
        </div>
        <div className={`rounded-lg p-4 ${votingMet ? 'bg-green-100' : 'bg-red-100'}`}>
          <div className="text-sm font-medium text-gray-600 mb-1">Voting Control</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">{primaryOwner?.voting_pct || 0}%</span>
            <span className={`text-sm font-medium ${votingMet ? 'text-green-600' : 'text-red-600'}`}>
              {votingMet ? `✓ ≥${minOwnership}%` : `✗ <${minOwnership}%`}
            </span>
          </div>
        </div>
        <div className="bg-green-100 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-600 mb-1">Unconditional Ownership</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">Direct</span>
            <span className="text-sm font-medium text-green-600">✓ Meets</span>
          </div>
        </div>
      </div>
      <div className="mt-4 text-sm text-green-800">
        <strong>Primary Owner:</strong> {config.primaryOwnerName}
      </div>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [isExporting, setIsExporting] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [data, setData] = useState(captableData)
  const totalCapital = data.metadata.total_capital_raised
  const totalShares = captableData.ownership_summary.reduce((sum, o) => sum + o.total_shares, 0)
  const primaryOwner = captableData.ownership_summary.find(o => o.stockholder === config.primaryOwnerName)

  // Set document title and favicon from config
  useEffect(() => {
    document.title = `${config.companyName} - ${config.companyTagline}`
    const favicon = document.querySelector("link[rel='icon']")
    if (favicon && config.faviconPath) {
      favicon.href = config.faviconPath
    }
  }, [])

  const handleExportPDF = async () => {
    setIsExporting(true)
    try {
      await exportToPDF(captableData, null, `${config.companyName.toLowerCase().replace(/\s+/g, '-')}-captable.pdf`)
    } catch (err) {
      console.error('PDF export failed:', err)
    }
    setIsExporting(false)
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'timeline', label: 'Timeline', icon: History },
    { id: 'calculator', label: 'Dilution Calculator', icon: Calculator },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'ownership', label: 'Ownership', icon: Shield },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {config.logoPath && (
                <img src={config.logoPath} alt={config.companyName} className="h-12 w-12" />
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{config.companyName}</h1>
                <p className="text-gray-500">{config.companyTagline}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowAdmin(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Admin
              </button>
              <button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Export PDF'}
              </button>
              <div className="text-right text-sm text-gray-500">
                <div>As of: {captableData.ownership_summary[0]?.as_of_date}</div>
                <div>Source: {captableData.metadata.source}</div>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-1 mt-6 -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-gray-50 text-blue-600 border border-gray-200 border-b-gray-50' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Grid - Always visible */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            icon={DollarSign} 
            title="Total Capital Raised" 
            value={formatCurrency(totalCapital)}
            subtitle="From 38 investors"
            color="green"
          />
          <StatCard 
            icon={Users} 
            title={`${config.primaryOwnerName} Ownership`}
            value={`${primaryOwner?.ownership_pct || 0}%`}
            subtitle={`${formatNumber(primaryOwner?.total_shares || 0)} shares`}
            color="blue"
          />
          <StatCard 
            icon={Percent} 
            title="Voting Control" 
            value={`${primaryOwner?.voting_pct || 0}%`}
            subtitle="Founder voting rights"
            color="purple"
          />
          <StatCard 
            icon={TrendingUp} 
            title="Total Shares" 
            value={formatNumber(totalShares)}
            subtitle="Fully diluted"
            color="amber"
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <OwnershipChart />
              <CapitalRaisedChart />
            </div>

            {/* Data Tables */}
            <div className="space-y-4">
              <CollapsibleSection title="Common Stock" icon={Building2} defaultOpen={true}>
                <CommonStockTable />
              </CollapsibleSection>

              <CollapsibleSection title="Preferred Stock / Convertible Debt" icon={DollarSign}>
                <PreferredStockTable />
              </CollapsibleSection>

              <CollapsibleSection title="Option Grants" icon={TrendingUp}>
                <OptionGrantsTable />
              </CollapsibleSection>
            </div>
          </>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <OwnershipTimeline />
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Events</h3>
              <div className="space-y-3">
                {getHistoricalData().map((event, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-16 text-sm font-medium text-gray-500">{event.date}</div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{event.event}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-blue-600">{event.ownershipPct}%</div>
                      <div className="text-xs text-gray-500">{formatNumber(event.totalShares)} shares</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calculator' && (
          <DilutionCalculator />
        )}

        {activeTab === 'search' && (
          <InvestorSearch />
        )}

        {activeTab === 'ownership' && (
          <SDVOSBStatus />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center text-sm text-gray-500">
          {config.companyName} Cap Table Viewer • Data extracted {captableData.metadata.extracted}
        </div>
      </footer>

      {/* Admin Panel */}
      {showAdmin && (
        <AdminPanel 
          initialData={data}
          onSave={(newData) => {
            setData(newData)
            // Download the updated JSON for manual save
            const blob = new Blob([JSON.stringify(newData, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'captable.json'
            a.click()
            URL.revokeObjectURL(url)
          }}
          onClose={() => setShowAdmin(false)}
        />
      )}
    </div>
  )
}

export default App
