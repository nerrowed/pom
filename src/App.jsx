import React, { useState, useEffect, useRef } from 'react';
import {
  Printer, RotateCcw, Layers, User, Fuel,
  DollarSign, Clock, HelpCircle, FileText, Copy, Check
} from 'lucide-react';
import pertaminaLogoPng from './logo-pertamina.png';

const FUEL_PRESETS = {
  'PERTALITE':      { name: 'PERTALITE',      price: 10000, color: 'pertalite' },
  'PERTAMAX':       { name: 'PERTAMAX',       price: 12500, color: 'pertamax' },
  'PERTAMAX TURBO': { name: 'PERTAMAX TURBO', price: 14500, color: 'pertamax-turbo' },
  'BIO SOLAR':      { name: 'BIO SOLAR',      price: 6800,  color: 'bio-solar' },
  'DEXLITE':        { name: 'DEXLITE',        price: 14250, color: 'dexlite' },
  'PERTAMINA DEX':  { name: 'PERTAMINA DEX',  price: 16000, color: 'pertamina-dex' },
};

// ──────────────────────────────────────────────────────────────────────────────
// Number helpers — Indonesian format
// ──────────────────────────────────────────────────────────────────────────────
const fmtIdr = (v) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v);

// volume: "3.00" (dot decimal, as requested in layout)
const fmtVol = (v) => parseFloat(v).toFixed(2);

// parse Indonesian-formatted string back to JS number
const parseIdNum = (s, isDecimal = false) => {
  let clean = s.replace(/[^\d.,-]/g, '');
  if (isDecimal) {
    clean = clean.replace(',', '.');
    return parseFloat(clean) || 0;
  } else {
    clean = clean.replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  }
};

const padTime = (n) => String(n).padStart(2, '0');
const nowStr = () => {
  const d = new Date();
  return `${padTime(d.getDate())}/${padTime(d.getMonth()+1)}/${d.getFullYear()}  ${padTime(d.getHours())}:${padTime(d.getMinutes())}:${padTime(d.getSeconds())}`;
};

// ──────────────────────────────────────────────────────────────────────────────
// Inline-editable span helper
// ──────────────────────────────────────────────────────────────────────────────
function Editable({ r, onBlur, style, children }) {
  return (
    <span
      ref={r}
      contentEditable
      suppressContentEditableWarning
      onBlur={onBlur}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } }}
      className="editable-field"
      style={style}
    >
      {children}
    </span>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// App
// ──────────────────────────────────────────────────────────────────────────────
export default function App() {
  // Receipt state — defaults match the reference receipt image exactly
  const [spbuCode,   setSpbuCode]   = useState('64.731.02');
  const [spbuName,   setSpbuName]   = useState('SPBU RTA MILONO');
  const [address,    setAddress]    = useState('Jl. RTA MILONO PALANGKA RAYA');
  const [shift,      setShift]      = useState('2');
  const [transNo,    setTransNo]    = useState('2315892');
  const [dateTime,   setDateTime]   = useState('24/06/2023  12:42:37');
  const [pump,       setPump]       = useState('2');
  const [product,    setProduct]    = useState('PERTALITE');
  const [ppl,        setPpl]        = useState(10000);     // price per liter
  const [calcMode,   setCalcMode]   = useState('price');   // 'price' | 'volume'
  const [total,      setTotal]      = useState(30000);
  const [vol,        setVol]        = useState(3.00);
  const [operator,   setOperator]   = useState('RISA');
  const [payment,    setPayment]    = useState('CASH');
  const [footer,     setFooter]     = useState('TERIMA KASIH SELAMAT JALAN');

  const [income, setIncome]     = useState(2350000);
  const [txCount, setTxCount]   = useState(65);
  const [copied, setCopied]     = useState(false);

  // Refs for inline editing
  const rSpbuCode  = useRef(); const rSpbuName = useRef(); const rAddress  = useRef();
  const rShift     = useRef(); const rTransNo  = useRef(); const rDateTimeDate = useRef(); const rDateTimeTime = useRef();
  const rPump      = useRef(); const rProduct  = useRef(); const rPpl      = useRef();
  const rVol       = useRef(); const rTotal    = useRef(); const rOperator = useRef();
  const rCash      = useRef(); const rFooter   = useRef();

  // ── Calculations ──────────────────────────────────────────────────
  useEffect(() => {
    if (calcMode === 'price' && ppl > 0) setVol(total / ppl);
  }, [total, ppl, calcMode]);

  useEffect(() => {
    if (calcMode === 'volume' && ppl > 0) setTotal(Math.round(vol * ppl));
  }, [vol, ppl, calcMode]);

  // ── Helpers ───────────────────────────────────────────────────────
  const syncTxt = (ref, setter) => {
    if (ref.current) setter((ref.current.innerText || '').trim());
  };
  const syncNum = (ref, setter, mode) => {
    if (ref.current) {
      const isVol = mode === 'volume';
      setter(parseIdNum((ref.current.innerText || '').trim(), isVol));
      if (mode) setCalcMode(mode);
    }
  };

  const handleFuelPreset = (key) => {
    const p = FUEL_PRESETS[key]; if (p) { setProduct(p.name); setPpl(p.price); }
  };

  const handlePrint = () => {
    setIncome(prev => prev + total); setTxCount(prev => prev + 1); window.print();
  };

  const handleReset = () => {
    setSpbuCode('64.731.02'); setSpbuName('SPBU RTA MILONO');
    setAddress('Jl. RTA MILONO PALANGKA RAYA');
    setShift('2'); setTransNo('2315892'); setDateTime('24/06/2023  12:42:37');
    setPump('2'); setProduct('PERTALITE'); setPpl(10000);
    setCalcMode('price'); setTotal(30000); setVol(3.00);
    setOperator('RISA'); setPayment('CASH'); setFooter('TERIMA KASIH SELAMAT JALAN');
  };

  const handleCopy = () => {
    const t = `        PERTAMINA\n      ${spbuCode}\n   ${spbuName}\n${address}\n${'─'.repeat(34)}\nShift : ${shift}           No Trans : ${transNo}\nWaktu : ${dateTime}\n${'─'.repeat(34)}\nPulau/Pompa  :             ${pump}\nNama Produk  :     ${product}\nHarga/Liter  : Rp. ${fmtIdr(ppl)}\nVolume  (L)  :          ${fmtVol(vol)}\nTotal Harga  : Rp. ${fmtIdr(total)}\nOperator     :          ${operator}\n${'─'.repeat(34)}\n${payment}\n\n                       ${fmtIdr(total)}\n${'─'.repeat(34)}\n   ${footer}`;
    navigator.clipboard.writeText(t).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  // Split dateTime into date and time parts for dual rendering on receipt
  const dateTimeParts = (dateTime || '').split(/ {2,}/);
  const datePart = dateTimeParts[0] || '';
  const timePart = dateTimeParts[1] || '';

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="app-container">

      {/* HEADER */}
      <header className="app-header no-print">
        <div style={{ display:'flex', alignItems:'center' }}>
          <div className="logo-badge">
            <div className="logo-drop"/>
            <div className="logo-text">
              <span className="pom">POM</span><span className="mini">MINI</span>
            </div>
          </div>
        </div>
        <div className="user-profile">
          <div className="user-info">
            <span className="user-greet">HELLO!</span>
            <span className="user-name">Admin Riski</span>
          </div>
          <div className="user-avatar"><User size={20}/></div>
        </div>
      </header>

      {/* STATS */}
      <section className="dashboard-grid no-print">
        <div className="stat-card">
          <div className="stat-icon"><DollarSign size={24}/></div>
          <div className="stat-content">
            <span className="stat-label">Total Pendapatan</span>
            <span className="stat-value">Rp {fmtIdr(income)}</span>
            <span className="stat-change up">▲ 12% vs kemarin</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Layers size={24}/></div>
          <div className="stat-content">
            <span className="stat-label">Total Transaksi</span>
            <span className="stat-value">{txCount} Transaksi</span>
            <span className="stat-change up">▲ 8.2% vs kemarin</span>
          </div>
        </div>
      </section>

      {/* FUEL CARDS */}
      <section className="fuel-prices-section no-print">
        <h2 className="section-title"><Fuel size={20}/> Produk Bahan Bakar (Klik untuk pilih)</h2>
        <div className="fuel-grid">
          {Object.values(FUEL_PRESETS).map(f => (
            <button key={f.name} className={`fuel-card ${f.color}`} onClick={() => handleFuelPreset(f.name)}>
              <div className="fuel-card-icon"><Fuel size={18}/></div>
              <span className="fuel-card-name">{f.name}</span>
              <span className="fuel-card-price">Rp {fmtIdr(f.price)}/L</span>
            </button>
          ))}
        </div>
      </section>

      {/* WORKSPACE */}
      <main className="workspace-container">

        {/* ── FORM PANEL ── */}
        <div className="control-card no-print">
          <h2 className="control-section-header"><FileText size={20}/> Pengaturan Transaksi</h2>
          <div className="form-group-grid">
            <div className="form-group">
              <label>Kode SPBU</label>
              <input value={spbuCode} onChange={e => setSpbuCode(e.target.value)}/>
            </div>
            <div className="form-group">
              <label>Nama SPBU</label>
              <input value={spbuName} onChange={e => setSpbuName(e.target.value)}/>
            </div>
            <div className="form-group full-width">
              <label>Alamat SPBU</label>
              <textarea value={address} onChange={e => setAddress(e.target.value)}/>
            </div>
            <div className="form-group">
              <label>Shift</label>
              <input value={shift} onChange={e => setShift(e.target.value)}/>
            </div>
            <div className="form-group">
              <label>No. Transaksi</label>
              <div style={{display:'flex',gap:'0.5rem'}}>
                <input value={transNo} onChange={e => setTransNo(e.target.value)} style={{flex:1}}/>
                <button type="button" className="btn btn-secondary" style={{padding:'0.5rem 0.75rem'}}
                  onClick={() => setTransNo(String(Math.floor(1000000+Math.random()*9000000)))}>
                  <RotateCcw size={16}/>
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Waktu / Tanggal</label>
              <div style={{display:'flex',gap:'0.5rem'}}>
                <input value={dateTime} onChange={e => setDateTime(e.target.value)} style={{flex:1}}/>
                <button type="button" className="btn btn-secondary" style={{padding:'0.5rem 0.75rem'}}
                  onClick={() => setDateTime(nowStr())}><Clock size={16}/></button>
              </div>
            </div>
            <div className="form-group">
              <label>Nama Produk</label>
              <input value={product} onChange={e => setProduct(e.target.value.toUpperCase())}/>
            </div>
            <div className="form-group">
              <label>Harga/Liter (Rp)</label>
              <input type="number" value={ppl} onChange={e => setPpl(Number(e.target.value))}/>
            </div>
            <div className="form-group full-width">
              <label>Mode Kalkulasi</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input type="radio" name="cm" value="price" checked={calcMode==='price'} onChange={() => setCalcMode('price')}/>
                  <span>Nominal (Rp)</span>
                </label>
                <label className="radio-option">
                  <input type="radio" name="cm" value="volume" checked={calcMode==='volume'} onChange={() => setCalcMode('volume')}/>
                  <span>Volume (L)</span>
                </label>
              </div>
            </div>
            {calcMode === 'price'
              ? <div className="form-group"><label>Total Harga (Rp)</label>
                  <input type="number" value={total} onChange={e => setTotal(Number(e.target.value))}/></div>
              : <div className="form-group"><label>Volume (Liter)</label>
                  <input type="number" step="0.01" value={vol} onChange={e => setVol(Number(e.target.value))}/></div>
            }
            {calcMode === 'price'
              ? <div className="form-group"><label>Volume (hasil)</label>
                  <input value={fmtVol(vol)} disabled style={{background:'hsl(220,20%,93%)',cursor:'not-allowed'}}/></div>
              : <div className="form-group"><label>Total Harga (hasil)</label>
                  <input value={`Rp ${fmtIdr(total)}`} disabled style={{background:'hsl(220,20%,93%)',cursor:'not-allowed'}}/></div>
            }
            <div className="form-group">
              <label>Pulau/Pompa No.</label>
              <input value={pump} onChange={e => setPump(e.target.value)}/>
            </div>
            <div className="form-group">
              <label>Operator</label>
              <input value={operator} onChange={e => setOperator(e.target.value.toUpperCase())}/>
            </div>
            <div className="form-group">
              <label>Metode Pembayaran</label>
              <select value={payment} onChange={e => setPayment(e.target.value)}>
                <option value="CASH">CASH</option>
                <option value="DEBIT">DEBIT CARD</option>
                <option value="CREDIT">CREDIT CARD</option>
                <option value="LINKAJA">LINKAJA</option>
                <option value="MYPERTAMINA">MYPERTAMINA</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>Pesan Kaki</label>
              <textarea value={footer} onChange={e => setFooter(e.target.value)}/>
            </div>
          </div>
          <div className="button-row">
            <button className="btn btn-primary" onClick={handlePrint}><Printer size={18}/> Cetak (Print)</button>
            <button className="btn btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={18}/> : <Copy size={18}/>} {copied ? 'Tersalin!' : 'Salin Teks'}
            </button>
            <button className="btn btn-danger btn-secondary" onClick={handleReset}><RotateCcw size={18}/> Reset</button>
          </div>
        </div>

        {/* ── RECEIPT PREVIEW ── */}
        <div className="preview-card">
          <h2 className="section-title no-print" style={{alignSelf:'flex-start'}}>
            <Printer size={20}/> Pratinjau Struk
          </h2>
          <div className="receipt-instructions no-print">
            <HelpCircle size={14}/>
            <span>Klik teks pada struk untuk mengedit langsung</span>
          </div>

          <div className="receipt-wrapper">
            <div className="receipt-paper">

              {/* ═══ LOGO ═══ */}
              <div className="rcp-logo-row">
                <img src={pertaminaLogoPng} alt="PERTAMINA" className="rcp-logo-img" />
              </div>

              {/* ═══ STATION INFO ═══ */}
              <div className="rcp-center">
                <div className="rcp-spbu-code">
                  <Editable r={rSpbuCode} onBlur={() => syncTxt(rSpbuCode, setSpbuCode)}>{spbuCode}</Editable>
                </div>
                <div className="rcp-spbu-name">
                  <Editable r={rSpbuName} onBlur={() => syncTxt(rSpbuName, setSpbuName)}>{spbuName}</Editable>
                </div>
                <div className="rcp-address">
                  <span ref={rAddress} contentEditable suppressContentEditableWarning
                    onBlur={() => syncTxt(rAddress, setAddress)}
                    className="editable-field" style={{display:'block',textAlign:'center',whiteSpace:'pre-wrap'}}>
                    {address}
                  </span>
                </div>
              </div>

              {/* ═══ SEPARATOR ═══ */}
              <div className="rcp-line"/>

              {/* ═══ SHIFT + TRANS ═══ */}
              <div className="rcp-row-sb">
                <span>
                  Shift :&nbsp;
                  <Editable r={rShift} onBlur={() => syncTxt(rShift, setShift)}>{shift}</Editable>
                </span>
                <span>
                  No Trans :&nbsp;
                  <Editable r={rTransNo} onBlur={() => syncTxt(rTransNo, setTransNo)}>{transNo}</Editable>
                </span>
              </div>

              {/* ═══ WAKTU ═══ */}
              <div className="rcp-row-sb">
                <span>
                  Waktu :&nbsp;
                  <Editable r={rDateTimeDate} onBlur={() => {
                    const newDate = (rDateTimeDate.current.innerText || '').trim();
                    setDateTime(`${newDate}  ${timePart}`);
                  }}>{datePart}</Editable>
                </span>
                <span>
                  <Editable r={rDateTimeTime} onBlur={() => {
                    const newTime = (rDateTimeTime.current.innerText || '').trim();
                    setDateTime(`${datePart}  ${newTime}`);
                  }}>{timePart}</Editable>
                </span>
              </div>

              {/* ═══ SEPARATOR ═══ */}
              <div className="rcp-line"/>

              {/* ═══ DETAIL ROWS  (label fixed-width | colon | value right-aligned) ═══ */}
              <div className="rcp-details">

                <div className="rcp-row">
                  <span className="rcp-lbl">Pulau/Pompa</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    <Editable r={rPump} onBlur={() => syncTxt(rPump, setPump)}>{pump}</Editable>
                  </span>
                </div>

                <div className="rcp-row">
                  <span className="rcp-lbl">Nama Produk</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    <Editable r={rProduct} onBlur={() => syncTxt(rProduct, v => setProduct(v.toUpperCase()))}>{product}</Editable>
                  </span>
                </div>

                <div className="rcp-row">
                  <span className="rcp-lbl">Harga/Liter</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    Rp.&nbsp;<Editable r={rPpl} onBlur={() => syncNum(rPpl, setPpl)}>{fmtIdr(ppl)}</Editable>
                  </span>
                </div>

                <div className="rcp-row">
                  <span className="rcp-lbl">Volume</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    (L)&nbsp;<Editable r={rVol} onBlur={() => syncNum(rVol, setVol, 'volume')}>{fmtVol(vol)}</Editable>
                  </span>
                </div>

                <div className="rcp-row">
                  <span className="rcp-lbl">Total Harga</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    Rp.&nbsp;<Editable r={rTotal} onBlur={() => syncNum(rTotal, setTotal, 'price')}>{fmtIdr(total)}</Editable>
                  </span>
                </div>

                <div className="rcp-row">
                  <span className="rcp-lbl">Operator</span>
                  <span className="rcp-col">:</span>
                  <span className="rcp-val">
                    <Editable r={rOperator} onBlur={() => syncTxt(rOperator, v => setOperator(v.toUpperCase()))}>{operator}</Editable>
                  </span>
                </div>
              </div>

              {/* ═══ SEPARATOR ═══ */}
              <div className="rcp-line"/>

              {/* ═══ PAYMENT ═══ */}
              <div className="rcp-payment-label">{payment}</div>
              <div className="rcp-payment-amount">
                <Editable r={rCash} onBlur={() => syncNum(rCash, setTotal, 'price')}>{fmtIdr(total)}</Editable>
              </div>

              {/* ═══ SEPARATOR ═══ */}
              <div className="rcp-line"/>

              {/* ═══ FOOTER ═══ */}
              <div className="rcp-footer">
                <span ref={rFooter} contentEditable suppressContentEditableWarning
                  onBlur={() => syncTxt(rFooter, setFooter)}
                  className="editable-field"
                  style={{display:'block',textAlign:'center',whiteSpace:'pre-line'}}>
                  {footer}
                </span>
              </div>

            </div>{/* /receipt-paper */}
          </div>{/* /receipt-wrapper */}

          <button className="btn btn-primary no-print" onClick={handlePrint} style={{width:'100%'}}>
            <Printer size={18}/> Cetak Struk Sekarang
          </button>
        </div>

      </main>

      <footer className="app-footer no-print">
        <p>© 2026 POM MINI Receipt Generator. All rights reserved.</p>
      </footer>
    </div>
  );
}
