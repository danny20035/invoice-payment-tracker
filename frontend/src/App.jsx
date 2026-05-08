import { useState, useEffect } from 'react'
import axios from 'axios'

const API = 'http://localhost:5000/invoices'

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root {
    width: 100%;
    min-height: 100vh;
    margin: 0;
    padding: 0;
    background: #07060e;
  }

  body {
    color: #f0ede8;
    font-family: 'DM Sans', sans-serif;
  }

  .app {
    width: 100%;
    min-height: 100vh;
    background: #07060e;
    background-image:
      radial-gradient(ellipse 100% 60% at 10% 0%, rgba(212,175,55,0.12) 0%, transparent 55%),
      radial-gradient(ellipse 80% 50% at 90% 100%, rgba(184,134,11,0.1) 0%, transparent 55%),
      radial-gradient(ellipse 60% 40% at 50% 50%, rgba(99,102,241,0.04) 0%, transparent 60%);
    position: relative;
    overflow-x: hidden;
  }

  /* Golden grain texture overlay */
  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E");
    background-size: 200px 200px;
    pointer-events: none;
    z-index: 0;
    opacity: 0.4;
    mix-blend-mode: overlay;
  }

  /* Golden shimmer lines */
  .app::after {
    content: '';
    position: fixed;
    inset: 0;
    background:
      linear-gradient(105deg, transparent 40%, rgba(212,175,55,0.03) 50%, transparent 60%),
      linear-gradient(195deg, transparent 40%, rgba(212,175,55,0.02) 50%, transparent 60%);
    pointer-events: none;
    z-index: 0;
  }

  .inner {
    position: relative;
    z-index: 1;
    width: 100%;
    padding: 48px 56px;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 52px;
    animation: fadeDown 0.7s cubic-bezier(.22,.68,0,1.2) both;
  }

  .header-left { display: flex; flex-direction: column; gap: 6px; }

  .header-eyebrow {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 2.5px;
    text-transform: uppercase;
    background: linear-gradient(90deg, #d4af37, #f5d060);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .header-left h1 {
    font-family: 'Syne', sans-serif;
    font-size: 52px;
    font-weight: 800;
    letter-spacing: -2.5px;
    background: linear-gradient(135deg, #ffffff 0%, #f5d060 40%, #d4af37 70%, #a5b4fc 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
  }

  .header-left p { color: #4b5563; font-size: 14px; font-weight: 300; margin-top: 4px; }

  .header-right { display: flex; align-items: center; gap: 14px; }

  .header-stat {
    background: rgba(212,175,55,0.05);
    border: 1px solid rgba(212,175,55,0.15);
    border-radius: 16px;
    padding: 14px 22px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }

  .header-stat::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent);
  }

  .header-stat-num {
    font-family: 'Syne', sans-serif;
    font-size: 24px;
    font-weight: 800;
    background: linear-gradient(135deg, #f5d060, #d4af37);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .header-stat-label { font-size: 11px; color: #4b5563; letter-spacing: 0.5px; margin-top: 2px; }

  .header-badge {
    background: linear-gradient(135deg, rgba(212,175,55,0.15), rgba(184,134,11,0.1));
    border: 1px solid rgba(212,175,55,0.3);
    color: #f5d060;
    padding: 12px 20px;
    border-radius: 14px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.5px;
  }

  /* Cards */
  .cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 32px;
    animation: fadeUp 0.7s cubic-bezier(.22,.68,0,1.2) 0.1s both;
  }

  .card {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(212,175,55,0.1);
    border-radius: 24px;
    padding: 28px;
    position: relative;
    overflow: hidden;
    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    cursor: default;
  }

  .card:hover {
    transform: translateY(-4px);
    border-color: rgba(212,175,55,0.25);
    box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(212,175,55,0.05);
  }

  .card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
  }

  .card.gold::before   { background: linear-gradient(90deg, transparent, #d4af37, transparent); }
  .card.amber::before  { background: linear-gradient(90deg, transparent, #fbbf24, transparent); }
  .card.green::before  { background: linear-gradient(90deg, transparent, #34d399, transparent); }

  /* Golden corner accent */
  .card::after {
    content: '';
    position: absolute;
    bottom: -30px; right: -30px;
    width: 80px; height: 80px;
    border-radius: 50%;
    opacity: 0.06;
  }

  .card.gold::after  { background: #d4af37; }
  .card.amber::after { background: #fbbf24; }
  .card.green::after { background: #34d399; }

  .card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }

  .card-icon {
    width: 46px; height: 46px;
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
  }

  .card-icon.gold  { background: rgba(212,175,55,0.12); border: 1px solid rgba(212,175,55,0.2); }
  .card-icon.amber { background: rgba(251,191,36,0.12); border: 1px solid rgba(251,191,36,0.2); }
  .card-icon.green { background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.2); }

  .card-trend {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    font-weight: 600;
  }

  .card-trend.gold  { background: rgba(212,175,55,0.12); color: #f5d060; border: 1px solid rgba(212,175,55,0.2); }
  .card-trend.amber { background: rgba(251,191,36,0.12); color: #fbbf24; border: 1px solid rgba(251,191,36,0.2); }
  .card-trend.green { background: rgba(52,211,153,0.12); color: #34d399; border: 1px solid rgba(52,211,153,0.2); }

  .card-label {
    font-size: 11px;
    color: #4b5563;
    letter-spacing: 1px;
    text-transform: uppercase;
    font-weight: 600;
  }

  .card-value {
    font-family: 'Syne', sans-serif;
    font-size: 38px;
    font-weight: 800;
    margin-top: 6px;
    letter-spacing: -2px;
    line-height: 1;
  }

  .card-value.gold  { background: linear-gradient(135deg, #f5d060, #d4af37); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .card-value.amber { color: #fbbf24; }
  .card-value.green { color: #34d399; }

  /* Divider */
  .gold-divider {
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(212,175,55,0.2), rgba(212,175,55,0.4), rgba(212,175,55,0.2), transparent);
    margin: 8px 0 32px;
  }

  /* Form Section */
  .form-section {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(212,175,55,0.12);
    border-radius: 24px;
    padding: 32px;
    margin-bottom: 24px;
    animation: fadeUp 0.7s cubic-bezier(.22,.68,0,1.2) 0.2s both;
    position: relative;
    overflow: hidden;
  }

  .form-section::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent);
  }

  .form-section::after {
    content: '';
    position: absolute;
    top: -80px; right: -80px;
    width: 240px; height: 240px;
    background: radial-gradient(circle, rgba(212,175,55,0.06) 0%, transparent 70%);
    pointer-events: none;
  }

  .form-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }

  .form-title {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #e5e7eb, #f5d060);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.5px;
  }

  .form-subtitle { font-size: 13px; color: #4b5563; margin-top: 3px; }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr auto;
    gap: 14px;
    align-items: end;
  }

  .input-group { display: flex; flex-direction: column; gap: 8px; }

  .input-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: rgba(212,175,55,0.7);
  }

  .input {
    background: rgba(212,175,55,0.03);
    border: 1px solid rgba(212,175,55,0.1);
    border-radius: 14px;
    padding: 14px 18px;
    color: #f0ede8;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    width: 100%;
  }

  .input::placeholder { color: #2d3748; }

  .input:focus {
    border-color: rgba(212,175,55,0.4);
    background: rgba(212,175,55,0.05);
    box-shadow: 0 0 0 3px rgba(212,175,55,0.08);
  }

  input[type="date"] { color-scheme: dark; }

  .btn-add {
    background: linear-gradient(135deg, #d4af37 0%, #f5d060 50%, #d4af37 100%);
    background-size: 200% 100%;
    color: #07060e;
    border: none;
    border-radius: 14px;
    padding: 14px 28px;
    font-family: 'Syne', sans-serif;
    font-size: 14px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
    transition: background-position 0.4s, transform 0.2s, box-shadow 0.2s;
    letter-spacing: 0.5px;
    box-shadow: 0 4px 20px rgba(212,175,55,0.25);
    height: 50px;
  }

  .btn-add:hover {
    background-position: right center;
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(212,175,55,0.4);
  }

  .btn-add:active { transform: translateY(0); }

  /* Table Section */
  .table-section {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(212,175,55,0.1);
    border-radius: 24px;
    overflow: hidden;
    animation: fadeUp 0.7s cubic-bezier(.22,.68,0,1.2) 0.3s both;
    position: relative;
  }

  .table-section::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent);
  }

  .table-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px 32px;
    border-bottom: 1px solid rgba(212,175,55,0.08);
    background: rgba(212,175,55,0.02);
  }

  .table-title-group { display: flex; flex-direction: column; gap: 3px; }

  .table-title {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    font-weight: 700;
    background: linear-gradient(135deg, #e5e7eb, #f5d060);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.5px;
  }

  .table-subtitle { font-size: 12px; color: #4b5563; }

  .filters { display: flex; gap: 8px; }

  .filter-btn {
    padding: 8px 18px;
    border-radius: 12px;
    border: 1px solid rgba(212,175,55,0.1);
    background: rgba(212,175,55,0.03);
    color: #6b7280;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .filter-btn:hover { border-color: rgba(212,175,55,0.25); color: #d1d5db; }

  .filter-btn.active {
    background: rgba(212,175,55,0.12);
    border-color: rgba(212,175,55,0.35);
    color: #f5d060;
  }

  .filter-btn.active-paid {
    background: rgba(52,211,153,0.12);
    border-color: rgba(52,211,153,0.35);
    color: #34d399;
  }

  .filter-btn.active-overdue {
    background: rgba(248,113,113,0.12);
    border-color: rgba(248,113,113,0.35);
    color: #f87171;
  }

  table { width: 100%; border-collapse: collapse; }

  thead tr { border-bottom: 1px solid rgba(212,175,55,0.08); }

  thead th {
    padding: 16px 32px;
    text-align: left;
    font-size: 10px;
    font-weight: 600;
    color: rgba(212,175,55,0.4);
    letter-spacing: 1.5px;
    text-transform: uppercase;
    background: rgba(212,175,55,0.02);
  }

  tbody tr {
    border-bottom: 1px solid rgba(212,175,55,0.05);
    transition: background 0.15s;
  }

  tbody tr:last-child { border-bottom: none; }
  tbody tr:hover { background: rgba(212,175,55,0.03); }

  td { padding: 18px 32px; font-size: 14px; color: #9ca3af; vertical-align: middle; }

  .client-cell { display: flex; align-items: center; gap: 12px; }

  .client-avatar {
    width: 38px; height: 38px;
    border-radius: 12px;
    background: linear-gradient(135deg, rgba(212,175,55,0.2), rgba(184,134,11,0.15));
    border: 1px solid rgba(212,175,55,0.25);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif;
    font-size: 13px;
    font-weight: 800;
    color: #f5d060;
    flex-shrink: 0;
  }

  .client-name { font-weight: 500; color: #f0ede8; font-size: 15px; }
  .client-id { font-size: 11px; color: #374151; margin-top: 2px; letter-spacing: 0.5px; }

  .amount {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    background: linear-gradient(135deg, #e5e7eb, #f5d060);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-size: 15px;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 14px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  .badge::before {
    content: '';
    width: 6px; height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .badge-open {
    background: rgba(212,175,55,0.1);
    border: 1px solid rgba(212,175,55,0.25);
    color: #f5d060;
  }
  .badge-open::before { background: #d4af37; box-shadow: 0 0 8px rgba(212,175,55,0.8); animation: blink 2s ease infinite; }

  .badge-paid {
    background: rgba(52,211,153,0.1);
    border: 1px solid rgba(52,211,153,0.25);
    color: #34d399;
  }
  .badge-paid::before { background: #34d399; box-shadow: 0 0 8px rgba(52,211,153,0.8); }

  .badge-overdue {
    background: rgba(248,113,113,0.1);
    border: 1px solid rgba(248,113,113,0.25);
    color: #f87171;
  }
  .badge-overdue::before { background: #f87171; box-shadow: 0 0 8px rgba(248,113,113,0.8); }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  .due-date { color: #6b7280; font-size: 13px; }
  .due-date.overdue { color: #f87171; }

  .actions { display: flex; align-items: center; gap: 10px; }

  .status-select {
    background: #0d0c18;
    border: 1px solid rgba(212,175,55,0.15);
    border-radius: 10px;
    padding: 8px 12px;
    color: #d1d5db;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
    -webkit-appearance: auto;
    appearance: auto;
  }

  .status-select option {
    background: #0d0c18 !important;
    color: #d1d5db !important;
    font-family: 'DM Sans', sans-serif;
  }

  .status-select:focus { border-color: rgba(212,175,55,0.4); }

  .btn-delete {
    background: rgba(248,113,113,0.06);
    border: 1px solid rgba(248,113,113,0.15);
    color: #f87171;
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
    font-weight: 500;
  }

  .btn-delete:hover {
    background: rgba(248,113,113,0.15);
    border-color: rgba(248,113,113,0.3);
  }

  /* Empty & Alert States */
  .empty-state {
    text-align: center;
    padding: 80px 24px;
    color: #374151;
  }

  .empty-icon { font-size: 48px; margin-bottom: 16px; }

  .empty-state h3 {
    font-family: 'Syne', sans-serif;
    font-size: 18px;
    color: #4b5563;
    margin-bottom: 8px;
  }

  .empty-state p { font-size: 14px; color: #374151; }

  .error-bar {
    background: rgba(248,113,113,0.08);
    border: 1px solid rgba(248,113,113,0.2);
    color: #f87171;
    padding: 14px 22px;
    border-radius: 16px;
    margin-bottom: 24px;
    font-size: 14px;
    display: flex; align-items: center; gap: 10px;
    animation: fadeDown 0.3s ease;
  }

  .loading-bar {
    background: rgba(212,175,55,0.06);
    border: 1px solid rgba(212,175,55,0.15);
    color: #f5d060;
    padding: 14px 22px;
    border-radius: 16px;
    margin-bottom: 24px;
    font-size: 14px;
    display: flex; align-items: center; gap: 10px;
    animation: pulse 1.5s ease infinite;
  }

  .spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(212,175,55,0.2);
    border-top-color: #d4af37;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    flex-shrink: 0;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeDown { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

  @media (max-width: 900px) {
    .inner { padding: 24px 20px; }
    .form-grid { grid-template-columns: 1fr 1fr; }
    .btn-add { grid-column: span 2; }
    .cards { grid-template-columns: 1fr; }
    .header { flex-direction: column; align-items: flex-start; gap: 16px; }
  }
`

function App() {
  const [invoices, setInvoices] = useState([])
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState({ client_name: '', amount: '', due_date: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const loadInvoices = async () => {
    setLoading(true)
    setError(null)
    try {
      const url = filter === 'All' ? API : `${API}?status=${filter}`
      const res = await axios.get(url)
      setInvoices(res.data)
    } catch (err) {
      setError('Could not connect to server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadInvoices() }, [filter])

  const addInvoice = async () => {
    if (!form.client_name || !form.amount || !form.due_date) { alert('Please fill in all fields!'); return }
    try {
      await axios.post(API, form)
      setForm({ client_name: '', amount: '', due_date: '' })
      loadInvoices()
    } catch (err) { alert('Failed to add invoice.') }
  }

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/${id}`, { status })
      loadInvoices()
    } catch (err) { alert('Failed to update status.') }
  }

  const deleteInvoice = async (id) => {
    if (!window.confirm('Delete this invoice?')) return
    try {
      await axios.delete(`${API}/${id}`)
      loadInvoices()
    } catch (err) { alert('Failed to delete invoice.') }
  }

  const total = invoices.length
  const paid = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + Number(i.amount), 0)
  const pending = invoices.filter(i => i.status !== 'Paid').reduce((s, i) => s + Number(i.amount), 0)

  const getFilterClass = (s) => {
    if (filter !== s) return 'filter-btn'
    if (s === 'Paid') return 'filter-btn active-paid'
    if (s === 'Overdue') return 'filter-btn active-overdue'
    return 'filter-btn active'
  }

  const getBadgeClass = (s) => s === 'Paid' ? 'badge badge-paid' : s === 'Overdue' ? 'badge badge-overdue' : 'badge badge-open'
  const getInitials = (name) => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="inner">

          {/* Header */}
          <div className="header">
            <div className="header-left">
              <div className="header-eyebrow">⬡ Katpro Technologies — POC</div>
              <h1>Invoice Tracker</h1>
              <p>Track, manage and collect client payments in one place</p>
            </div>
            <div className="header-right">
              <div className="header-stat">
                <div className="header-stat-num">{total}</div>
                <div className="header-stat-label">Total</div>
              </div>
              <div className="header-stat">
                <div className="header-stat-num" style={{color:'#34d399'}}>{invoices.filter(i=>i.status==='Paid').length}</div>
                <div className="header-stat-label">Paid</div>
              </div>
              <div className="header-stat">
                <div className="header-stat-num" style={{color:'#f87171'}}>{invoices.filter(i=>i.status==='Overdue').length}</div>
                <div className="header-stat-label">Overdue</div>
              </div>
              <div className="header-badge">✦ Premium Dashboard</div>
            </div>
          </div>

          {error && <div className="error-bar"><span>⚠️</span>{error}</div>}
          {loading && <div className="loading-bar"><div className="spinner"></div>Loading invoices...</div>}

          {/* Cards */}
          <div className="cards">
            <div className="card gold">
              <div className="card-top">
                <div className="card-icon gold">📋</div>
                <span className="card-trend gold">All time</span>
              </div>
              <div className="card-label">Total Invoices</div>
              <div className="card-value gold">{total}</div>
            </div>
            <div className="card amber">
              <div className="card-top">
                <div className="card-icon amber">⏳</div>
                <span className="card-trend amber">Pending</span>
              </div>
              <div className="card-label">Amount Due</div>
              <div className="card-value amber">₹{pending.toFixed(2)}</div>
            </div>
            <div className="card green">
              <div className="card-top">
                <div className="card-icon green">✅</div>
                <span className="card-trend green">Collected</span>
              </div>
              <div className="card-label">Total Received</div>
              <div className="card-value green">₹{paid.toFixed(2)}</div>
            </div>
          </div>

          <div className="gold-divider"></div>

          {/* Form */}
          <div className="form-section">
            <div className="form-top">
              <div>
                <div className="form-title">✦ Create New Invoice</div>
                <div className="form-subtitle">Fill in the details to add a new invoice</div>
              </div>
            </div>
            <div className="form-grid">
              <div className="input-group">
                <label className="input-label">Client Name</label>
                <input className="input" placeholder="e.g. ABC Company"
                  value={form.client_name} onChange={e => setForm({...form, client_name: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Amount (₹)</label>
                <input className="input" placeholder="e.g. 5000" type="number"
                  value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Due Date</label>
                <input className="input" type="date"
                  value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />
              </div>
              <button className="btn-add" onClick={addInvoice}>+ Add Invoice</button>
            </div>
          </div>

          {/* Table */}
          <div className="table-section">
            <div className="table-header">
              <div className="table-title-group">
                <div className="table-title">All Invoices</div>
                <div className="table-subtitle">{total} invoice{total !== 1 ? 's' : ''} found</div>
              </div>
              <div className="filters">
                {['All','Open','Paid','Overdue'].map(s => (
                  <button key={s} className={getFilterClass(s)} onClick={() => setFilter(s)}>{s}</button>
                ))}
              </div>
            </div>

            {!loading && invoices.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No invoices found</h3>
                <p>Create your first invoice using the form above</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Client</th><th>Amount</th><th>Status</th><th>Due Date</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id}>
                      <td>
                        <div className="client-cell">
                          <div className="client-avatar">{getInitials(inv.client_name)}</div>
                          <div>
                            <div className="client-name">{inv.client_name}</div>
                            <div className="client-id">INV-{String(inv.id).padStart(4,'0')}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="amount">₹{Number(inv.amount).toFixed(2)}</span></td>
                      <td><span className={getBadgeClass(inv.status)}>{inv.status}</span></td>
                      <td><span className={`due-date ${inv.status==='Overdue'?'overdue':''}`}>{inv.due_date?.split('T')[0]}</span></td>
                      <td>
                        <div className="actions">
                          <select className="status-select" value={inv.status}
                            onChange={e => updateStatus(inv.id, e.target.value)}>
                            <option value="Open">Open</option>
                            <option value="Paid">Paid</option>
                            <option value="Overdue">Overdue</option>
                          </select>
                          <button className="btn-delete" onClick={() => deleteInvoice(inv.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </>
  )
}

export default App