import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../config/axios';
import './Dashboard.css';

const Gauge = ({ value, total, color, colorBg, label1, label2, pct1, pct2, lbl1, lbl2, onClick, title }) => {
  const R = 70, SW = 20;
  const arc = Math.PI * R;
  const dash1 = total > 0 ? (value / total) * arc : 0;
  return (
    <div className="db-gauge-card db-card" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="db-gauge-title">
        <span>{title}</span>
        <span className="db-dots">...</span>
      </div>
      <div className="db-gauge-wrap">
        <svg viewBox="0 0 180 100" className="db-gauge-svg">
          <path d="M 20,90 A 70,70 0 0,1 160,90" fill="none" stroke="#f0f0f0" strokeWidth={SW} strokeLinecap="round"/>
          <path d="M 20,90 A 70,70 0 0,1 160,90" fill="none" stroke={colorBg} strokeWidth={SW} strokeLinecap="round"
            strokeDasharray={(arc - dash1) + ' ' + arc} strokeDashoffset={-dash1}/>
          <path d="M 20,90 A 70,70 0 0,1 160,90" fill="none" stroke={color} strokeWidth={SW} strokeLinecap="round"
            strokeDasharray={dash1 + ' ' + arc}/>
          <text x="90" y="70" textAnchor="middle" fontSize="9" fill="#aaa" fontFamily="Segoe UI,sans-serif">{label1}</text>
          <text x="90" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1a1a4e" fontFamily="Segoe UI,sans-serif">{value}{label2 ? '/' + label2 : ''}</text>
        </svg>
      </div>
      <div className="db-gauge-legend">
        <div className="db-gauge-leg-item"><span className="db-gauge-dot" style={{ background: color }}></span><span>{lbl1}</span></div>
        <div className="db-gauge-leg-item"><span className="db-gauge-dot" style={{ background: colorBg }}></span><span>{lbl2}</span></div>
      </div>
      <div className="db-gauge-pcts">
        <span className="db-gauge-pct" style={{ color: color }}>{pct1}%</span>
        <span className="db-gauge-pct" style={{ color: '#f97316' }}>{pct2}%</span>
      </div>
    </div>
  );
};

const leaveStatusLabel = (s) => {
  if (s === 'pending') return { text: 'En attente', cls: 'sb-pending' };
  if (s === 'approved') return { text: 'Approuve', cls: 'sb-approved' };
  return { text: 'Refuse', cls: 'sb-rejected' };
};

const COLORS = ['#3b82f6','#22c55e','#f97316','#a855f7','#14b8a6','#e8533a','#eab308'];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [empR, deptR, leavR, certR, contR, msgR, pendR] = await Promise.all([
        axiosInstance.get('/employees'),
        axiosInstance.get('/departments'),
        axiosInstance.get('/leaves'),
        axiosInstance.get('/certificates'),
        axiosInstance.get('/contracts'),
        axiosInstance.get('/messages'),
        axiosInstance.get('/users/pending'),
      ]);
      setEmployees(empR.data || []);
      setDepartments(deptR.data || []);
      setLeaves(leavR.data || []);
      setCertificates(certR.data || []);
      setContracts(contR.data || []);
      setMessages(msgR.data || []);
      setPendingUsers(pendR.data.users || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const totalEmp = employees.length;
  const activeEmp = employees.filter(e => e.status === 'active' || !e.status).length;
  const inactiveEmp = totalEmp - activeEmp;
  const activePct = totalEmp > 0 ? Math.round((activeEmp / totalEmp) * 100) : 0;

  const totalDept = departments.length;
  const emptyDept = departments.filter(d => !d.employees_count || d.employees_count === 0).length;
  const filledDept = totalDept - emptyDept;
  const filledPct = totalDept > 0 ? Math.round((filledDept / totalDept) * 100) : 0;

  const totalLeaves = leaves.length;
  const pendingLeaves = leaves.filter(l => l.status === 'pending').length;
  const approvedLeaves = leaves.filter(l => l.status === 'approved').length;
  const pendingLeavePct = totalLeaves > 0 ? Math.round((pendingLeaves / totalLeaves) * 100) : 0;
  const approvedLeavePct = totalLeaves > 0 ? Math.round((approvedLeaves / totalLeaves) * 100) : 0;

  const totalCerts = certificates.length;
  const pendingCerts = certificates.filter(c => c.status === 'pending').length;
  const pendingCertPct = totalCerts > 0 ? Math.round((pendingCerts / totalCerts) * 100) : 0;
  const approvedCertPct = totalCerts > 0 ? 100 - pendingCertPct : 0;

  const totalContracts = contracts.length;
  const activeContracts = contracts.filter(c => c.status === 'active').length;
  const activeContractPct = totalContracts > 0 ? Math.round((activeContracts / totalContracts) * 100) : 0;

  const totalMsgs = messages.length;
  const unreadMsgs = messages.filter(m => !m.is_read).length;
  const unreadPct = totalMsgs > 0 ? Math.round((unreadMsgs / totalMsgs) * 100) : 0;

  const totalPending = pendingUsers.length;

  if (loading) return <div className="db-loading"><div className="db-spinner"></div></div>;

  return (
    <div className="db-page">
      <div className="db-header">
        <div>
          <h1 className="db-welcome">Bonjour, {user && user.name ? user.name.split(' ')[0] : 'Admin'} !</h1>
          <p className="db-sub">Voici un apercu de votre systeme RH</p>
        </div>
        <div className="db-date">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      <div className="db-gauges-grid">
        <Gauge title="Total Employes" value={activeEmp} total={totalEmp} label2={totalEmp}
          color="#e8533a" colorBg="#ffd0c4" label1="Total"
          pct1={activePct} pct2={100 - activePct} lbl1="Actifs" lbl2="Inactifs"
          onClick={() => navigate('/dashboard/employees')} />

        <Gauge title="Departements" value={filledDept} total={totalDept} label2={totalDept}
          color="#22c55e" colorBg="#bbf7d0" label1="Total"
          pct1={filledPct} pct2={100 - filledPct} lbl1="Total" lbl2="Vides"
          onClick={() => navigate('/dashboard/departments')} />

        <Gauge title="Conges" value={pendingLeaves} total={totalLeaves || 1} label2={totalLeaves}
          color="#f97316" colorBg="#fed7aa" label1="En attente"
          pct1={pendingLeavePct} pct2={approvedLeavePct} lbl1="En attente" lbl2="Approuves"
          onClick={() => navigate('/dashboard/leaves')} />

        <Gauge title="Certificats" value={pendingCerts} total={totalCerts || 1} label2={totalCerts}
          color="#a855f7" colorBg="#e9d5ff" label1="En attente"
          pct1={pendingCertPct} pct2={approvedCertPct} lbl1="En attente" lbl2="Approuves"
          onClick={() => navigate('/dashboard/certificates')} />

        <Gauge title="Contrats" value={activeContracts} total={totalContracts || 1} label2={totalContracts}
          color="#14b8a6" colorBg="#99f6e4" label1="Actifs"
          pct1={activeContractPct} pct2={100 - activeContractPct} lbl1="Actifs" lbl2="Inactifs"
          onClick={() => navigate('/dashboard/contracts')} />

        <Gauge title="Messages" value={unreadMsgs} total={totalMsgs || 1} label2={totalMsgs}
          color="#e8533a" colorBg="#fecaca" label1="Non lus"
          pct1={unreadPct} pct2={100 - unreadPct} lbl1="Non lus" lbl2="Lus"
          onClick={() => navigate('/dashboard/messages')} />

        <Gauge title="Demandes acces" value={totalPending} total={totalPending || 1} label2={null}
          color="#eab308" colorBg="#fef08a" label1="En attente"
          pct1={totalPending > 0 ? 100 : 0} pct2={0} lbl1="En attente" lbl2="Traites"
          onClick={() => navigate('/dashboard/pending-users')} />
      </div>

      <div className="db-bottom-row">
        <div className="db-card">
          <div className="db-sec-head">
            <span className="db-sec-title">Conges recents</span>
            <button className="db-sec-link" onClick={() => navigate('/dashboard/leaves')}>Voir tout</button>
          </div>
          <table className="db-table">
            <thead>
              <tr><th>Employe</th><th>Type</th><th>Debut</th><th>Fin</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {leaves.length === 0
                ? <tr><td colSpan={5} className="db-empty">Aucun conge</td></tr>
                : leaves.slice(0, 6).map((l, i) => {
                    const s = leaveStatusLabel(l.status);
                    const empName = l.employee
                      ? ((l.employee.first_name || '') + ' ' + (l.employee.last_name || '')).trim()
                      : (l.user ? l.user.name : '--');
                    const initiale = empName ? empName.charAt(0).toUpperCase() : '?';
                    return (
                      <tr key={i}>
                        <td><div className="db-emp-cell"><div className="db-emp-av" style={{ background: COLORS[i % COLORS.length] }}>{initiale}</div>{empName}</div></td>
                        <td>{l.type || '--'}</td>
                        <td>{l.start_date ? new Date(l.start_date).toLocaleDateString('fr-FR') : '--'}</td>
                        <td>{l.end_date ? new Date(l.end_date).toLocaleDateString('fr-FR') : '--'}</td>
                        <td><span className={'db-badge ' + s.cls}>{s.text}</span></td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>

        <div className="db-card">
          <div className="db-sec-head">
            <span className="db-sec-title">Employes recents</span>
            <button className="db-sec-link" onClick={() => navigate('/dashboard/employees')}>Voir tout</button>
          </div>
          <div className="db-emp-list">
            {employees.length === 0
              ? <div className="db-empty">Aucun employe</div>
              : employees.slice(0, 6).map((emp, i) => {
                  const fullName = ((emp.first_name || '') + ' ' + (emp.last_name || '')).trim() || emp.name || '--';
                  const initiale = fullName ? fullName.charAt(0).toUpperCase() : '?';
                  const photoSrc = emp.photo ? (emp.photo.startsWith('http') ? emp.photo : 'http://localhost:8000' + emp.photo) : null;
                  const posLabel = (emp.position && emp.position.title) || (emp.department && emp.department.name) || '--';
                  return (
                    <div key={i} className="db-emp-row">
                      {photoSrc ? <img src={photoSrc} alt={fullName} className="db-emp-av-img" /> : <div className="db-emp-av" style={{ background: COLORS[i % COLORS.length] }}>{initiale}</div>}
                      <div className="db-emp-info">
                        <span className="db-emp-name">{fullName}</span>
                        <span className="db-emp-dept">{posLabel}</span>
                      </div>
                      <span className={'db-badge ' + (emp.status === 'inactive' ? 'sb-inactive' : 'db-badge-active')}>{emp.status === 'inactive' ? 'Inactif' : 'Actif'}</span>
                    </div>
                  );
                })
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;