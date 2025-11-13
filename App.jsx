/*
PharmaTrack - Maquette interactive (React)
-----------------------------------------
Prototype autonome (utilise localStorage comme backend simulé).

Dépendances:
- qrcode
- html5-qrcode
- react-icons
*/

import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';
import { FiPlus, FiSearch, FiMapPin, FiLogOut } from 'react-icons/fi';

// --- Utilities : stockage local ---
const STORAGE_KEY = 'pharmatrack_boxes_v1';

const loadBoxes = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveBoxes = (boxes) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(boxes));
};

// --- Default sample data ---
const sampleBoxes = [
  {
    id: 'BX-001',
    content: 'Insuline - Lot A12, 10 flacons',
    status: 'Préparée',
    events: [],
  },
  {
    id: 'BX-002',
    content: 'Antibiotiques - Lot B07, 5 boîtes',
    status: 'Préparée',
    events: [],
  },
];

// --- App ---
export default function App() {
  const [user, setUser] = useState(null); // {role: 'admin'|'driver', name}

  useEffect(() => {
    // initial load
    const boxes = loadBoxes();
    if (boxes.length === 0) {
      saveBoxes(sampleBoxes);
    }
  }, []);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen" style={{padding:'8px'}}>
      <Header user={user} onLogout={() => setUser(null)} />
      <div style={{marginTop:18}}>
        {user.role === 'admin' ? (
          <AdminView />
        ) : (
          <DriverView driverName={user.name} />
        )}
      </div>
    </div>
  );
}

// --- Header ---
function Header({ user, onLogout }) {
  return (
    <header className="flex items-center justify-between" style={{marginBottom:8}}>
      <div className="flex items-center" style={{gap:12}}>
        <div style={{width:48,height:48,background:'linear-gradient(135deg,#0ea5a4,#10b981)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700}}>PT</div>
        <div>
          <div className="text-lg">PharmaTrack</div>
          <div className="text-sm" style={{color:'#374151'}}>Suivi des caisses pharmaceutiques</div>
        </div>
      </div>
      <div className="flex items-center" style={{gap:12}}>
        <div className="text-sm" style={{color:'#374151'}}>Connecté en tant que <strong>{user.name}</strong> ({user.role})</div>
        <button className="p-2 bg-white shadow rounded" onClick={onLogout}><FiLogOut /> Déconnexion</button>
      </div>
    </header>
  );
}

// --- Login ---
function Login({ onLogin }) {
  const [role, setRole] = useState('admin');
  const [name, setName] = useState('');

  return (
    <div className="max-w-lg" style={{margin:'60px auto',background:'white',padding:18,borderRadius:10,boxShadow:'0 6px 20px rgba(2,6,23,0.08)'}}>
      <h2 className="text-2xl" style={{marginBottom:8}}>Bienvenue sur PharmaTrack</h2>
      <p className="text-sm" style={{color:'#374151',marginBottom:12}}>Choisis ton profil pour commencer : administrateur (ordinateur) ou livreur (téléphone).</p>
      <div style={{marginBottom:12}}>
        <label className="block text-sm">Nom</label>
        <input className="mt-1 block" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ton nom" style={{width:'100%',padding:8,borderRadius:6,border:'1px solid #e5e7eb'}} />
      </div>
      <div style={{marginBottom:12}}>
        <label className="block text-sm">Rôle</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{width:'100%',padding:8,borderRadius:6,border:'1px solid #e5e7eb'}}>
          <option value="admin">Administrateur</option>
          <option value="driver">Livreur</option>
        </select>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end'}}>
        <button className="px-4 py-2" style={{background:'#0ea5a4',color:'white',borderRadius:8}} onClick={() => onLogin({ role, name: name || (role === 'admin' ? 'Admin' : 'Livreur') })}>Entrer</button>
      </div>
    </div>
  );
}

// --- Admin View ---
function AdminView() {
  const [boxes, setBoxes] = useState(loadBoxes());
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const handler = () => setBoxes(loadBoxes());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  useEffect(() => saveBoxes(boxes), [boxes]);

  const createBox = async (content) => {
    const id = `BX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const newBox = { id, content, status: 'Préparée', events: [{ type: 'created', at: new Date().toISOString() }] };
    const next = [newBox, ...boxes];
    setBoxes(next);
  };

  const updateBox = (id, payload) => {
    const next = boxes.map(b => b.id === id ? { ...b, ...payload } : b);
    setBoxes(next);
  };

  const addEvent = (id, ev) => {
    const next = boxes.map(b => b.id === id ? { ...b, events: [...b.events, ev], status: ev.status || b.status } : b);
    setBoxes(next);
  };

  const filtered = boxes.filter(b => b.id.includes(filter.toUpperCase()) || b.content.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="flex" style={{gap:20}}>
      <div style={{flex:2}}>
        <div className="flex items-center justify-between" style={{marginBottom:12}}>
          <h3 className="text-lg">Tableau des caisses</h3>
          <div style={{display:'flex',gap:8}}>
            <input placeholder="Recherche ID ou contenu" value={filter} onChange={(e) => setFilter(e.target.value)} style={{padding:8,borderRadius:6,border:'1px solid #e5e7eb'}} />
            <NewBoxForm onCreate={createBox} />
          </div>
        </div>

        <div className="bg-white rounded shadow p-4">
          <table>
            <thead>
              <tr className="text-sm" style={{color:'#6b7280'}}>
                <th>ID</th>
                <th>Contenu</th>
                <th>Statut</th>
                <th>Dernière position</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id}>
                  <td className="py-3 font-mono">{b.id}</td>
                  <td>{b.content}</td>
                  <td>{b.status}</td>
                  <td>{b.events.length ? lastLocation(b) : '-'}</td>
                  <td>
                    <button className="px-3 py-1" style={{background:'#bbf7d0',borderRadius:6}} onClick={() => setSelected(b)}>Voir</button>
                    <button className="ml-2 px-3 py-1" style={{marginLeft:8,background:'white',border:'1px solid #e5e7eb',borderRadius:6}} onClick={async () => { const code = await QRForBox(b.id); downloadDataUrl(code, `${b.id}-qrcode.png`) }}>Télécharger QR</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{flex:1}}>
        <div className="bg-white rounded shadow p-4 mb-4">
          <h4 className="font-semibold">Carte (positions récentes)</h4>
          <PositionsList boxes={boxes} onCenter={(id) => setSelected(boxes.find(b => b.id === id))} />
        </div>

        <div className="bg-white rounded shadow p-4">
          <h4 className="font-semibold">Détails / Historique</h4>
          {selected ? <BoxDetails box={selected} onAddEvent={(ev) => addEvent(selected.id, ev)} onUpdate={(payload) => updateBox(selected.id, payload)} /> : <div className="text-sm" style={{color:'#6b7280'}}>Sélectionne une caisse pour voir l'historique</div>}
        </div>
      </div>
    </div>
  );
}

function lastLocation(box) {
  const loc = [...box.events].reverse().find(e => e.lat && e.lng);
  if (!loc) return '-';
  const d = new Date(loc.at).toLocaleString();
  return `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)} (${d})`;
}

function PositionsList({ boxes, onCenter }) {
  const positions = boxes.map(b => ({ id: b.id, ev: [...b.events].reverse().find(e => e.lat && e.lng) })).filter(x => x.ev);
  if (positions.length === 0) return <div className="text-sm" style={{color:'#6b7280'}}>Aucune position enregistrée</div>;
  return (
    <div>
      <ul style={{listStyle:'none',padding:0,margin:0}}>
        {positions.map(p => (
          <li key={p.id} style={{display:'flex',justifyContent:'space-between',marginBottom:10,alignItems:'center'}}>
            <div>
              <div className="font-mono">{p.id}</div>
              <div className="text-xs" style={{color:'#6b7280'}}>{p.ev.lat.toFixed(4)}, {p.ev.lng.toFixed(4)}</div>
            </div>
            <button className="px-2 py-1" style={{background:'#bbf7d0',borderRadius:6}} onClick={() => onCenter(p.id)}>Voir</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BoxDetails({ box, onAddEvent, onUpdate }) {
  const [note, setNote] = useState('');

  return (
    <div>
      <div style={{marginBottom:8}}><strong>{box.id}</strong> — {box.content}</div>
      <div className="text-sm" style={{color:'#6b7280',marginBottom:12}}>Statut actuel : {box.status}</div>

      <div style={{marginBottom:12}}>
        <label className="block text-xs" style={{color:'#6b7280'}}>Ajouter une note / événement</label>
        <input className="w-full p-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex: remis au service X" style={{padding:8,borderRadius:6,border:'1px solid #e5e7eb'}} />
        <div style={{display:'flex',gap:8,marginTop:8}}>
          <button style={{padding:'8px 12px',background:'#0ea5a4',color:'white',borderRadius:6}} onClick={() => { if (!note) return; onAddEvent({ type: 'note', text: note, at: new Date().toISOString() }); setNote(''); }}>Ajouter</button>
          <button style={{padding:'8px 12px',background:'#f3f4f6',borderRadius:6}} onClick={() => { onUpdate({ status: 'Livrée' }); onAddEvent({ type: 'status', status: 'Livrée', at: new Date().toISOString() }); }}>Marquer Livrée</button>
        </div>
      </div>

      <div>
        <h5 className="font-semibold">Historique</h5>
        <ul style={{marginTop:8,padding:0,listStyle:'none'}}>
          {box.events.length === 0 && <li className="text-sm" style={{color:'#6b7280'}}>Aucun événement</li>}
          {box.events.map((e, i) => (
            <li key={i} style={{padding:8,background:'#f9fafb',borderRadius:6,marginBottom:8}}>
              <div className="text-xs" style={{color:'#6b7280'}}>{new Date(e.at).toLocaleString()}</div>
              <div>{e.type === 'status' ? `Statut : ${e.status}` : e.type === 'note' ? e.text : JSON.stringify(e)}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function NewBoxForm({ onCreate }) {
  const [content, setContent] = useState('');
  return (
    <div style={{display:'flex',gap:8,alignItems:'center'}}>
      <input placeholder="Contenu de la caisse" value={content} onChange={(e) => setContent(e.target.value)} style={{padding:8,borderRadius:6,border:'1px solid #e5e7eb'}} />
      <button style={{padding:'8px 12px',background:'#0ea5a4',color:'white',borderRadius:8}} onClick={() => { if (!content) return; onCreate(content); setContent(''); }}><FiPlus /> Créer</button>
    </div>
  );
}

async function QRForBox(boxId) {
  const payload = JSON.stringify({ boxId });
  // génère DataURL
  return await QRCode.toDataURL(payload, { margin: 2, width: 300 });
}

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// --- Driver View (livreur) ---
function DriverView({ driverName }) {
  const [boxes, setBoxes] = useState(loadBoxes());
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => saveBoxes(boxes), [boxes]);

  const startScanner = async () => {
    setScanResult(null);
    setScanning(true);
    const html5QrCode = new Html5Qrcode('reader');
    scannerRef.current = html5QrCode;
    try {
      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          try {
            const parsed = JSON.parse(decodedText);
            handleScan(parsed.boxId);
          } catch (e) {
            handleScan(decodedText);
          }
        },
        (errorMessage) => {
          // ignore
        }
      );
    } catch (e) {
      alert('Impossible d\\'accéder à la caméra — vérifie les permissions.');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      await scannerRef.current.clear();
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleScan = async (boxId) => {
    setScanResult(boxId);
    await stopScanner();

    const coords = await getPosition();
    const now = new Date().toISOString();

    const boxesData = loadBoxes();
    const idx = boxesData.findIndex(b => b.id === boxId);
    if (idx === -1) {
      if (!confirm(`Caisse ${boxId} inconnue. Voulez-vous la créer?`)) return;
      boxesData.unshift({ id: boxId, content: 'Créer manuellement', status: 'En transit', events: [{ type: 'scan', at: now, lat: coords?.lat, lng: coords?.lng, driver: driverName }] });
    } else {
      boxesData[idx].events.push({ type: 'scan', at: now, lat: coords?.lat, lng: coords?.lng, driver: driverName });
      boxesData[idx].status = 'En transit';
    }
    saveBoxes(boxesData);
    setBoxes(boxesData);
    alert(`Scan enregistré pour ${boxId}`);
  };

  const markDelivered = (boxId) => {
    const boxesData = loadBoxes();
    const idx = boxesData.findIndex(b => b.id === boxId);
    if (idx === -1) return alert('Caisse introuvable');
    const now = new Date().toISOString();
    boxesData[idx].status = 'Livrée';
    boxesData[idx].events.push({ type: 'status', status: 'Livrée', at: now, driver: driverName });
    saveBoxes(boxesData);
    setBoxes(boxesData);
    alert(`${boxId} marqué comme livré`);
  };

  return (
    <div style={{maxWidth:720,margin:'0 auto'}}>
      <h3 className="text-lg" style={{marginBottom:8}}>Espace livreur</h3>
      <p className="text-sm" style={{color:'#374151',marginBottom:12}}>Bonjour <strong>{driverName}</strong> — utilise la caméra pour scanner la caisse et enregistrer la position.</p>

      <div className="bg-white rounded shadow p-4 mb-4">
        <div style={{display:'flex',gap:8}}>
          <button style={{padding:'8px 12px',background:'#0ea5a4',color:'white',borderRadius:8}} onClick={() => scanning ? stopScanner() : startScanner()}>{scanning ? 'Arrêter le scan' : 'Démarrer le scan'}</button>
          <button style={{padding:'8px 12px',background:'#10b981',color:'white',borderRadius:8}} onClick={() => { const id = prompt('ID de la caisse à marquer livrée'); if (id) markDelivered(id); }}>Marquer Livrée (manuel)</button>
        </div>

        <div id="reader" className="mt-4" style={{width:'100%',height:320,background:'#000',borderRadius:8}}></div>

        {scanResult && <div className="mt-3 p-3" style={{background:'#f8fafc',borderRadius:8}}>Dernier scan : <strong>{scanResult}</strong></div>}

        <div style={{marginTop:12}}>
          <h5 className="font-semibold">Caisses récentes</h5>
          <ul style={{marginTop:8,padding:0,listStyle:'none'}}>
            {boxes.slice(0, 8).map(b => (
              <li key={b.id} style={{padding:8,background:'#f9fafb',borderRadius:8,marginBottom:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div className="font-mono">{b.id}</div>
                  <div className="text-xs" style={{color:'#6b7280'}}>{b.content} — {b.status}</div>
                </div>
                <div>
                  <button style={{padding:'6px 10px',background:'#bbf7d0',borderRadius:6}} onClick={() => markDelivered(b.id)}>Livré</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

    </div>
  );
}

async function getPosition(timeout = 8000) {
  if (!navigator.geolocation) return null;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeout);
    navigator.geolocation.getCurrentPosition((pos) => {
      clearTimeout(timer);
      resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    }, () => {
      clearTimeout(timer);
      resolve(null);
    }, { enableHighAccuracy: true, maximumAge: 0, timeout });
  });
}

/*
Suggestions d'évolution :
1) Remplacer localStorage par Firebase/Firestore pour multi-utilisateur réel.
2) Ajouter capture photo + signature au moment de la livraison.
3) Support des lots et numéros de série dans l'objet 'content'.
*/
