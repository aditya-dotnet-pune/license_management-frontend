import React, { useState, useEffect } from 'react';

/**
 * CONFIGURATION
 * Set DEMO_MODE to false to connect to your local .NET API.
 */
const DEMO_MODE = false; 
const API_ROOT = "https://localhost:7132/api"; 

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Data States
  const [licenses, setLicenses] = useState([]);
  const [devices, setDevices] = useState([]);
  const [complianceReport, setComplianceReport] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [renewals, setRenewals] = useState([]);

  // Mock Data (Fallback)
  const MOCK_DATA = {
    licenses: [
        { licenseId: 1, productName: "Visual Studio 2022", vendor: "Microsoft", licenseType: "Per-Device", totalEntitlements: 2, cost: 500, expiryDate: "2025-12-31" },
        { licenseId: 2, productName: "Adobe CC", vendor: "Adobe", licenseType: "Subscription", totalEntitlements: 5, cost: 1200, expiryDate: "2024-01-15" }
    ],
    devices: [{ deviceId: 1, hostname: "DEV-LAPTOP-01", deviceType: "Laptop", os: "Windows 11", ownerUserId: "jane@corp.com", installations: [{ productName: "Visual Studio 2022" }] }],
    compliance: [
        { productName: "Visual Studio 2022", licenseType: "Per-Device", totalEntitlements: 2, usedLicenses: 3, status: "Under-licensed", gap: -1 },
        { productName: "Adobe CC", licenseType: "Subscription", totalEntitlements: 5, usedLicenses: 0, status: "Unused", gap: 5 }
    ],
    alerts: [],
    renewals: [
        { taskId: 1, licenseId: 1, status: "QuoteRequested", assignedTo: "finance@corp.com", dueDate: "2025-06-01", costEstimate: 5000, quoteReference: "QT-2024-999" }
    ]
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (DEMO_MODE) {
        if(licenses.length === 0) setLicenses(MOCK_DATA.licenses);
        if(devices.length === 0) setDevices(MOCK_DATA.devices);
        setComplianceReport(MOCK_DATA.compliance);
        if(renewals.length === 0) setRenewals(MOCK_DATA.renewals);
      } else {
        const licRes = await fetch(`${API_ROOT}/inventory/licenses`);
        const devRes = await fetch(`${API_ROOT}/inventory/devices`);
        const compRes = await fetch(`${API_ROOT}/compliance/report`);
        const alertRes = await fetch(`${API_ROOT}/compliance/alerts`);
        const renewRes = await fetch(`${API_ROOT}/compliance/renewals`);

        if (!licRes.ok) throw new Error("Failed to fetch licenses");
        
        setLicenses(await licRes.json());
        setDevices(await devRes.json());
        setComplianceReport(await compRes.json());
        
        if(alertRes.ok) setAlerts(await alertRes.json());
        if(renewRes.ok) setRenewals(await renewRes.json());
      }
    } catch (err) {
      console.error(err);
      setError("Connection Failed. Check Console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- STYLES ---
  const styles = `
    :root { --primary: #4f46e5; --bg: #f8fafc; --text: #0f172a; --sidebar: #1e293b; --card: #ffffff; --border: #e2e8f0; --danger: #ef4444; --success: #10b981; --warning: #f59e0b; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, sans-serif; background: var(--bg); color: var(--text); }
    .app-layout { display: flex; height: 100vh; }
    .sidebar { width: 250px; background: var(--sidebar); color: white; padding: 1.5rem; display: flex; flex-direction: column; }
    .content { flex: 1; padding: 2rem; overflow-y: auto; }
    
    .nav-btn { width: 100%; text-align: left; background: none; border: none; color: #cbd5e1; padding: 0.75rem; cursor: pointer; border-radius: 6px; margin-bottom: 0.25rem; }
    .nav-btn:hover { background: #334155; color: white; }
    .nav-btn.active { background: var(--primary); color: white; }
    
    .card { background: var(--card); border-radius: 8px; padding: 1.5rem; border: 1px solid var(--border); margin-bottom: 1.5rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; }
    
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; padding: 0.75rem; background: #f1f5f9; font-size: 0.85rem; color: #64748b; }
    td { padding: 0.75rem; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
    
    .btn { background: var(--primary); color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem; }
    .btn:hover { opacity: 0.9; }
    .btn.outline { background: white; border: 1px solid var(--border); color: var(--text); }
    .btn.danger { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; } 
    .btn.danger:hover { background: #fecaca; }
    .btn.success { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .btn.success:hover { background: #bbf7d0; }
    .btn.sm { padding: 0.25rem 0.5rem; font-size: 0.75rem; }
    
    .badge { padding: 0.2rem 0.5rem; border-radius: 99px; font-size: 0.75rem; font-weight: bold; }
    .badge.red { background: #fee2e2; color: #991b1b; }
    .badge.green { background: #d1fae5; color: #065f46; }
    .badge.yellow { background: #fef3c7; color: #92400e; }
    .badge.gray { background: #f3f4f6; color: #4b5563; }
    
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
    .modal { background: white; padding: 1.5rem; border-radius: 8px; width: 400px; max-width: 90%; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-size: 0.85rem; margin-bottom: 0.3rem; color: #64748b; }
    .form-group input, .form-group select { width: 100%; padding: 0.5rem; border: 1px solid var(--border); border-radius: 4px; }
    .flex-end { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .action-group { display: flex; gap: 0.5rem; }
  `;

  // --- SUB-COMPONENTS ---

  const Dashboard = () => {
    const totalCost = licenses.reduce((sum, item) => sum + item.cost, 0);
    const risks = complianceReport.filter(c => c.status === "Under-licensed").length;
    
    return (
        <div className="animate-fade">
            <h2>Dashboard</h2>
            <div className="grid-3">
                <div className="card">
                    <div style={{color:'#64748b', fontSize:'0.9rem'}}>Annual Spend</div>
                    <div style={{fontSize:'2rem', fontWeight:'bold', color:'#10b981'}}>${totalCost.toLocaleString()}</div>
                </div>
                <div className="card">
                    <div style={{color:'#64748b', fontSize:'0.9rem'}}>Compliance Risks</div>
                    <div style={{fontSize:'2rem', fontWeight:'bold', color: risks > 0 ? '#ef4444' : '#10b981'}}>{risks}</div>
                </div>
                <div className="card">
                    <div style={{color:'#64748b', fontSize:'0.9rem'}}>Devices Tracked</div>
                    <div style={{fontSize:'2rem', fontWeight:'bold'}}>{devices.length}</div>
                </div>
            </div>
        </div>
    );
  };

  const InventoryView = () => {
      const [showModal, setShowModal] = useState(false);
      const [form, setForm] = useState({ productName: '', vendor: '', licenseType: 'Per-User', totalEntitlements: 1, cost: 0 });
      const [editingId, setEditingId] = useState(null);
      const [searchTerm, setSearchTerm] = useState('');
      const [typeFilter, setTypeFilter] = useState('All');
      const [expiryFilter, setExpiryFilter] = useState('All');

      const filteredLicenses = licenses.filter(l => {
          const matchesSearch = l.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                l.vendor.toLowerCase().includes(searchTerm.toLowerCase());
          const matchesType = typeFilter === 'All' || l.licenseType === typeFilter;
          const today = new Date();
          const expDate = l.expiryDate ? new Date(l.expiryDate) : new Date('2099-12-31');
          const daysToExpiry = (expDate - today) / (1000 * 60 * 60 * 24);
          let matchesExpiry = true;
          if (expiryFilter === 'Expiring Soon') matchesExpiry = daysToExpiry > 0 && daysToExpiry <= 90;
          else if (expiryFilter === 'Expired') matchesExpiry = daysToExpiry < 0;
          else if (expiryFilter === 'Active') matchesExpiry = daysToExpiry > 0;
          return matchesSearch && matchesType && matchesExpiry;
      });

      const openCreate = () => {
          setForm({ productName: '', vendor: '', licenseType: 'Per-User', totalEntitlements: 1, cost: 0 });
          setEditingId(null);
          setShowModal(true);
      };

      const openEdit = (lic) => {
          setForm(lic);
          setEditingId(lic.licenseId);
          setShowModal(true);
      };

      const handleDelete = async (id) => {
          if (!window.confirm("Are you sure you want to delete this license?")) return;
          if (DEMO_MODE) {
              setLicenses(licenses.filter(l => l.licenseId !== id));
          } else {
              await fetch(`${API_ROOT}/inventory/licenses/${id}`, { method: 'DELETE' });
              fetchData();
          }
      };

      const handleSave = async (e) => {
          e.preventDefault();
          const payload = { ...form, expiryDate: form.expiryDate || new Date().toISOString() };

          if (DEMO_MODE) {
              if (editingId) {
                  setLicenses(licenses.map(l => l.licenseId === editingId ? { ...payload, licenseId: editingId } : l));
              } else {
                  setLicenses([...licenses, { ...payload, licenseId: Math.random() }]);
              }
          } else {
              const url = editingId ? `${API_ROOT}/inventory/licenses/${editingId}` : `${API_ROOT}/inventory/licenses`;
              const method = editingId ? 'PUT' : 'POST'; 
              try {
                  await fetch(url, {
                    method: method,
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(payload)
                  });
                  fetchData();
              } catch (err) {
                  alert("Failed to save.");
              }
          }
          setShowModal(false);
      };

      const handleFileUpload = async (event) => {
          const file = event.target.files[0];
          if (!file) return;
          const formData = new FormData();
          formData.append('file', file);
          if (!DEMO_MODE) {
              try {
                  const res = await fetch(`${API_ROOT}/inventory/import`, { method: 'POST', body: formData });
                  if (res.ok) { fetchData(); alert("Imported!"); } 
                  else alert("Import Failed.");
              } catch (err) { alert("Error importing file."); }
          } else { alert("Import simulated in Demo Mode."); }
      };

      return (
          <div className="animate-fade">
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'1rem', flexWrap:'wrap', gap:'1rem'}}>
                  <h2>Software Catalog</h2>
                  <div style={{display:'flex', gap:'0.5rem'}}>
                    <input type="file" id="csvInput" style={{display:'none'}} accept=".csv" onChange={handleFileUpload} />
                    <button className="btn outline" onClick={() => document.getElementById('csvInput').click()}>Import CSV</button>
                    <button className="btn" onClick={openCreate}>+ Add License</button>
                  </div>
              </div>

              <div className="card" style={{padding:'1rem', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'1rem', marginBottom:'1.5rem', background:'#f8fafc'}}>
                  <div className="form-group" style={{marginBottom:0}}>
                      <label style={{fontSize:'0.8rem'}}>Search</label>
                      <input placeholder="Product or Vendor..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} style={{background:'white'}}/>
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                      <label style={{fontSize:'0.8rem'}}>License Type</label>
                      <select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)} style={{background:'white'}}>
                          <option value="All">All Types</option>
                          <option value="Per-User">Per-User</option>
                          <option value="Per-Device">Per-Device</option>
                          <option value="Subscription">Subscription</option>
                          <option value="Concurrent">Concurrent</option>
                      </select>
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                      <label style={{fontSize:'0.8rem'}}>Expiry Status</label>
                      <select value={expiryFilter} onChange={e=>setExpiryFilter(e.target.value)} style={{background:'white'}}>
                          <option value="All">All Status</option>
                          <option value="Active">Active</option>
                          <option value="Expiring Soon">Expiring Soon (90 days)</option>
                          <option value="Expired">Expired</option>
                      </select>
                  </div>
              </div>

              <div className="card" style={{padding:0}}>
                  <table>
                      <thead><tr><th>Product</th><th>Vendor</th><th>Type</th><th>Count</th><th>Cost</th><th>Expiry</th><th>Actions</th></tr></thead>
                      <tbody>
                          {filteredLicenses.map(l => {
                              const days = l.expiryDate ? Math.ceil((new Date(l.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : 999;
                              return (
                                  <tr key={l.licenseId}>
                                      <td>{l.productName}</td>
                                      <td>{l.vendor}</td>
                                      <td>{l.licenseType}</td>
                                      <td>{l.totalEntitlements}</td>
                                      <td>${l.cost}</td>
                                      <td>
                                          {days < 0 ? <span className="badge red">Expired</span> : days < 90 ? <span className="badge yellow">{days} days</span> : <span className="badge gray">{new Date(l.expiryDate).toLocaleDateString()}</span>}
                                      </td>
                                      <td>
                                          <div className="action-group">
                                              <button className="btn sm outline" onClick={() => openEdit(l)}>Edit</button>
                                              <button className="btn sm danger" onClick={() => handleDelete(l.licenseId)}>Del</button>
                                          </div>
                                      </td>
                                  </tr>
                              );
                          })}
                          {filteredLicenses.length === 0 && <tr><td colSpan="7" style={{textAlign:'center', padding:'2rem', color:'#94a3b8'}}>No licenses match your filters.</td></tr>}
                      </tbody>
                  </table>
              </div>
              {showModal && (
                  <div className="modal-overlay">
                      <div className="modal">
                          <h3>{editingId ? 'Edit License' : 'New License'}</h3>
                          <form onSubmit={handleSave}>
                              <div className="form-group"><label>Product</label><input required value={form.productName} onChange={e=>setForm({...form, productName: e.target.value})} /></div>
                              <div className="form-group"><label>Vendor</label><input required value={form.vendor} onChange={e=>setForm({...form, vendor: e.target.value})} /></div>
                              <div className="form-group"><label>Type</label>
                                  <select value={form.licenseType} onChange={e=>setForm({...form, licenseType: e.target.value})}>
                                      <option>Per-User</option><option>Per-Device</option><option>Subscription</option>
                                  </select>
                              </div>
                              <div className="form-group"><label>Count (Entitlements)</label><input type="number" required value={form.totalEntitlements} onChange={e=>setForm({...form, totalEntitlements: parseInt(e.target.value)})} /></div>
                              <div className="form-group"><label>Cost</label><input type="number" required value={form.cost} onChange={e=>setForm({...form, cost: parseFloat(e.target.value)})} /></div>
                              <div className="flex-end"><button type="button" className="btn outline" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="btn">Save</button></div>
                          </form>
                      </div>
                  </div>
              )}
          </div>
      );
  };

  const DeviceView = () => {
      const [installModalId, setInstallModalId] = useState(null); 
      const [newApp, setNewApp] = useState({ productName: '', version: '1.0' });
      const [showDeviceModal, setShowDeviceModal] = useState(false);
      const [deviceForm, setDeviceForm] = useState({ hostname: '', deviceType: 'Laptop', os: '', ownerUserId: '' });
      const [editingDeviceId, setEditingDeviceId] = useState(null);

      const openCreateDevice = () => { setDeviceForm({ hostname: '', deviceType: 'Laptop', os: '', ownerUserId: '' }); setEditingDeviceId(null); setShowDeviceModal(true); }
      const openEditDevice = (dev) => { setDeviceForm(dev); setEditingDeviceId(dev.deviceId); setShowDeviceModal(true); }

      const handleDeleteDevice = async (id) => {
          if (!window.confirm("Delete this device?")) return;
          if (DEMO_MODE) setDevices(devices.filter(d => d.deviceId !== id));
          else { await fetch(`${API_ROOT}/inventory/devices/${id}`, { method: 'DELETE' }); fetchData(); }
      }

      const handleSaveDevice = async (e) => {
          e.preventDefault();
          if (DEMO_MODE) {
              if (editingDeviceId) setDevices(devices.map(d => d.deviceId === editingDeviceId ? { ...deviceForm, deviceId: editingDeviceId, installations: d.installations } : d));
              else setDevices([...devices, { ...deviceForm, deviceId: Math.random(), installations: [] }]);
          } else {
              const url = editingDeviceId ? `${API_ROOT}/inventory/devices/${editingDeviceId}` : `${API_ROOT}/inventory/devices`;
              const method = editingDeviceId ? 'PUT' : 'POST';
              try { await fetch(url, { method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(deviceForm) }); fetchData(); } 
              catch (err) { alert("Save failed."); }
          }
          setShowDeviceModal(false);
      }

      const handleAddApp = async (e) => {
          e.preventDefault();
          if(!DEMO_MODE) {
              await fetch(`${API_ROOT}/inventory/devices/${installModalId}/installations`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ ...newApp }) });
              fetchData();
          } else {
              setDevices(devices.map(d => d.deviceId === installModalId ? { ...d, installations: [...(d.installations || []), newApp] } : d));
          }
          setInstallModalId(null); setNewApp({ productName: '', version: '1.0' });
      };

      return (
          <div className="animate-fade">
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'1rem'}}>
                  <h2>Device Discovery</h2>
                  <div className="action-group"><button className="btn" onClick={openCreateDevice}>+ Add Device</button></div>
              </div>
              <div className="card" style={{padding:0}}>
                  <table>
                      <thead><tr><th>Hostname</th><th>User</th><th>OS</th><th>Apps</th><th>Action</th></tr></thead>
                      <tbody>
                          {devices.map(d => (
                              <tr key={d.deviceId}>
                                  <td><b>{d.hostname}</b></td>
                                  <td>{d.ownerUserId || '-'}</td>
                                  <td>{d.os}</td>
                                  <td>{d.installations && d.installations.length > 0 ? (d.installations.map((i, idx) => (<span key={idx} style={{display:'inline-block', background:'#eff6ff', color:'#1d4ed8', fontSize:'0.75rem', padding:'2px 6px', borderRadius:'4px', marginRight:'4px', marginBottom:'2px'}}>{i.productName}</span>))) : <span style={{color:'#94a3b8', fontSize:'0.8rem'}}>No Apps</span>}</td>
                                  <td>
                                      <div className="action-group">
                                          <button className="btn sm outline" onClick={() => setInstallModalId(d.deviceId)}>+ App</button>
                                          <button className="btn sm outline" onClick={() => openEditDevice(d)}>Edit</button>
                                          <button className="btn sm danger" onClick={() => handleDeleteDevice(d.deviceId)}>Del</button>
                                      </div>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
              {installModalId && ( <div className="modal-overlay"><div className="modal"><h3>Record Software Install</h3><form onSubmit={handleAddApp}><div className="form-group"><label>Product Name</label><input required placeholder="e.g. Visual Studio 2022" onChange={e => setNewApp({...newApp, productName: e.target.value})} /></div><div className="form-group"><label>Version</label><input required placeholder="e.g. 17.0" onChange={e => setNewApp({...newApp, version: e.target.value})} /></div><div className="flex-end"><button type="button" className="btn outline" onClick={() => setInstallModalId(null)}>Cancel</button><button type="submit" className="btn">Record Install</button></div></form></div></div> )}
              {showDeviceModal && ( <div className="modal-overlay"><div className="modal"><h3>{editingDeviceId ? 'Edit Device' : 'Add New Device'}</h3><form onSubmit={handleSaveDevice}><div className="form-group"><label>Hostname</label><input required value={deviceForm.hostname} onChange={e => setDeviceForm({...deviceForm, hostname: e.target.value})} /></div><div className="form-group"><label>Device Type</label><select value={deviceForm.deviceType} onChange={e => setDeviceForm({...deviceForm, deviceType: e.target.value})}><option>Laptop</option><option>Server</option><option>VM</option><option>Mobile</option></select></div><div className="form-group"><label>OS</label><input required value={deviceForm.os} onChange={e => setDeviceForm({...deviceForm, os: e.target.value})} /></div><div className="form-group"><label>Owner User ID (Email)</label><input value={deviceForm.ownerUserId} onChange={e => setDeviceForm({...deviceForm, ownerUserId: e.target.value})} /></div><div className="flex-end"><button type="button" className="btn outline" onClick={() => setShowDeviceModal(false)}>Cancel</button><button type="submit" className="btn">Save Device</button></div></form></div></div> )}
          </div>
      );
  };

  const ComplianceView = () => (
    <div className="animate-fade">
        <h2>Compliance Report</h2>
        <div className="card" style={{padding:0}}>
            <table>
                <thead><tr><th>Product</th><th>Type</th><th>Owned</th><th>Used</th><th>Gap</th><th>Status</th></tr></thead>
                <tbody>
                    {complianceReport.map((r, i) => {
                        let badgeClass = 'green';
                        if (r.status === 'Under-licensed') badgeClass = 'red';
                        else if (r.status === 'Over-licensed') badgeClass = 'yellow';
                        else if (r.status === 'Unused') badgeClass = 'gray';
                        return (
                            <tr key={i}>
                                <td><b>{r.productName}</b></td><td>{r.licenseType}</td><td>{r.totalEntitlements}</td><td>{r.usedLicenses}</td>
                                <td style={{fontWeight:'bold', color: r.gap < 0 ? '#ef4444' : '#10b981'}}>{r.gap}</td>
                                <td><span className={`badge ${badgeClass}`}>{r.status}</span></td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
  );

  const RenewalsView = () => {
    const [showForm, setShowForm] = useState(false);
    const [task, setTask] = useState({ licenseId: 1, status: 'Pending', assignedTo: '', dueDate: '', costEstimate: 0, quoteReference: '' });

    const handleSave = async (e) => {
      e.preventDefault();
      
      // FIX: Ensure empty date strings are converted to NULL before sending to .NET
      const payload = {
          ...task,
          dueDate: task.dueDate === '' ? null : task.dueDate
      };

      if (!DEMO_MODE) {
        try {
            const res = await fetch(`${API_ROOT}/compliance/renewals`, { 
                method: 'POST', 
                headers: {'Content-Type': 'application/json'}, 
                body: JSON.stringify(payload) 
            });
            
            if(!res.ok) {
                // FIXED: Check for JSON vs Text content
                const contentType = res.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const errData = await res.json();
                    console.error("Backend Error:", errData);
                    alert(`Error: ${errData.message || 'Unknown Server Error'}\n${errData.error || ''}`);
                } else {
                    const errText = await res.text();
                    console.error("Backend Error:", errText);
                    alert(`Error: ${errText}`);
                }
            } else {
                fetchData();
                setShowForm(false);
            }
        } catch (err) {
            console.error(err);
            alert("Network Error.");
        }
      } else {
        // Demo simulation
        setRenewals([...renewals, { ...payload, taskId: Math.random() }]);
        setShowForm(false);
      }
    };

    const handleDecision = async (task, decision) => {
        if (!window.confirm(`Are you sure you want to ${decision} this renewal?`)) return;
        const newStatus = decision === 'Approve' ? 'Approved' : 'Rejected';
        
        // Demo logic only for now unless PUT endpoint is added
        setRenewals(renewals.map(r => r.taskId === task.taskId ? { ...r, status: newStatus } : r));
    };

    return (
      <div className="animate-fade">
         <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem'}}>
            <h2>Renewal Workflows</h2>
            <button className="btn" onClick={() => setShowForm(true)}>+ New Renewal Task</button>
         </div>
         {showForm && (
            <div className="card" style={{border: '2px solid var(--primary)'}}>
                <h3>Create Renewal Task</h3>
                <form onSubmit={handleSave} style={{display:'grid', gap:'1rem', gridTemplateColumns:'1fr 1fr'}}>
                    <div className="form-group"><label>License ID</label><input type="number" required onChange={e => setTask({...task, licenseId: parseInt(e.target.value)})} /></div>
                    <div className="form-group"><label>Status</label>
                        <select onChange={e => setTask({...task, status: e.target.value})}>
                            <option>Pending</option><option>QuoteRequested</option>
                        </select>
                    </div>
                    <div className="form-group"><label>Assigned To</label><input onChange={e => setTask({...task, assignedTo: e.target.value})} /></div>
                    <div className="form-group"><label>Due Date</label><input type="date" onChange={e => setTask({...task, dueDate: e.target.value})} /></div>
                    <div className="form-group"><label>Est. Cost</label><input type="number" onChange={e => setTask({...task, costEstimate: parseFloat(e.target.value)})} /></div>
                    <div className="form-group"><label>Quote Link / Ref #</label><input placeholder="e.g. Q-9923 or URL" onChange={e => setTask({...task, quoteReference: e.target.value})} /></div>
                    <div style={{gridColumn:'1/-1', textAlign:'right'}}><button type="button" className="btn outline" style={{marginRight:'1rem'}} onClick={()=>setShowForm(false)}>Cancel</button><button type="submit" className="btn">Save Task</button></div>
                </form>
            </div>
         )}
         <div className="card" style={{padding:0}}>
            <table>
                <thead><tr><th>ID</th><th>License</th><th>Status</th><th>Assigned</th><th>Due Date</th><th>Quote</th><th>Cost</th><th>Actions</th></tr></thead>
                <tbody>
                    {renewals.map(r => (
                        <tr key={r.taskId}>
                            <td>#{r.taskId}</td>
                            <td>Lic-{r.licenseId}</td>
                            <td>
                                <span className={`badge ${r.status === 'Approved' ? 'green' : r.status === 'Rejected' ? 'red' : 'yellow'}`}>
                                    {r.status}
                                </span>
                            </td>
                            <td>{r.assignedTo}</td>
                            <td>{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '-'}</td>
                            <td>{r.quoteReference || <span style={{color:'#cbd5e1'}}>--</span>}</td>
                            <td>${r.costEstimate}</td>
                            <td>
                                {(r.status === 'Pending' || r.status === 'QuoteRequested') && (
                                    <div className="action-group">
                                        <button className="btn sm success" onClick={() => handleDecision(r, 'Approve')}>Approve</button>
                                        <button className="btn sm danger" onClick={() => handleDecision(r, 'Reject')}>Reject</button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </div>
    );
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app-layout">
        <aside className="sidebar">
          <div style={{fontSize:'1.2rem', fontWeight:'bold', marginBottom:'2rem'}}>📦 LicManager</div>
          <button className={`nav-btn ${activeTab==='dashboard'?'active':''}`} onClick={()=>setActiveTab('dashboard')}>Dashboard</button>
          <button className={`nav-btn ${activeTab==='inventory'?'active':''}`} onClick={()=>setActiveTab('inventory')}>Software Catalog</button>
          <button className={`nav-btn ${activeTab==='devices'?'active':''}`} onClick={()=>setActiveTab('devices')}>Device Discovery</button>
          <button className={`nav-btn ${activeTab==='compliance'?'active':''}`} onClick={()=>setActiveTab('compliance')}>Compliance</button>
          <button className={`nav-btn ${activeTab==='renewals'?'active':''}`} onClick={()=>setActiveTab('renewals')}>Renewals & Tasks</button>
          {DEMO_MODE && <div style={{marginTop:'auto', background:'#334155', padding:'0.5rem', borderRadius:'4px', fontSize:'0.8rem', textAlign:'center', color:'#fcd34d'}}>⚠️ Demo Mode</div>}
        </aside>
        <main className="content">
          {error && <div style={{background:'#fee2e2', color:'#991b1b', padding:'1rem', borderRadius:'8px', marginBottom:'1rem'}}>{error}</div>}
          {loading && <div style={{color:'#6366f1'}}>Loading data...</div>}
          
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'inventory' && <InventoryView />}
          {activeTab === 'devices' && <DeviceView />}
          {activeTab === 'compliance' && <ComplianceView />}
          {activeTab === 'renewals' && <RenewalsView />}
        </main>
      </div>
    </>
  );
}