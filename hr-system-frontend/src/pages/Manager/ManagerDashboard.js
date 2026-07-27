import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../config/axios';
import '../Dashboard.css';
import './ManagerDashboard.css';

const Gauge = ({ title, value, total, color, colorBg, label1, lbl1, lbl2, pct1, pct2, onClick }) => {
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
          <text x="90" y="88" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1a1a4e" fontFamily="Segoe UI,sans-serif">
            {value}{total ? '/' + total : ''}
          </text>
        </svg>
      </div>
      <div className="db-gauge-legend">
        <div className="db-gauge-leg-item"><span className="db-gauge-dot" style={{ background: color }}></span><span>{lbl1}</span></div>
        <div className="db-gauge-leg-item"><span className="db-gauge-dot" style={{ background: colorBg }}></span><span>{lbl2}</span></div>
      </div>
      <div className="db-gauge-pcts">
        <span className="db-gauge-pct" style={{ color }}>{pct1}%</span>
        <span className="db-gauge-pct" style={{ color: '#f97316' }}>{pct2}%</span>
      </div>
    </div>
  );
};

const leaveStatusLabel = (s) => {
  if (s === 'pending')  return { text: 'En attente', cls: 'sb-pending' };
  if (s === 'approved') return { text: 'Approuve',   cls: 'sb-approved' };
  return { text: 'Refuse', cls: 'sb-rejected' };
};

const COLORS = ['#e8533a','#3b82f6','#22c55e','#f97316','#a855f7','#14b8a6'];

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats]           = useState({ total_employees:0, pending_leaves:0, approved_leaves:0, pending_certificates:0, total_leaves:0, total_certificates:0 });
  const [department, setDepartment] = useState(null);
  const [leaves, setLeaves]         = useState([]);
  const [team, setTeam]             = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [statsR, userR, leavesR, teamR] = await Promise.all([
        axiosInstance.get('/manager/stats'),
        axiosInstance.get('/user'),
        axiosInstance.get('/manager/leaves'),
        axiosInstance.get('/manager/team'),
      ]);
      setStats(statsR.data);
      if (userR.data.department) setDepartment(userR.data.department);
      setLeaves(leavesR.data.leaves || []);
      setTeam(teamR.data.employees || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="db-loading"><div className="db-spinner"></div></div>;

  const totalLeaves = stats.total_leaves || leaves.length || 1;
  const totalCerts  = stats.total_certificates || 1;
  const pendingL    = stats.pending_leaves;
  const approvedL   = stats.approved_leaves;
  const pendingC    = stats.pending_certificates;
  const totalEmp    = stats.total_employees;

  const pendingLPct  = totalLeaves > 1 ? Math.round((pendingL  / totalLeaves) * 100) : 0;
  const approvedLPct = totalLeaves > 1 ? Math.round((approvedL / totalLeaves) * 100) : 0;
  const pendingCPct  = totalCerts  > 1 ? Math.round((pendingC  / totalCerts)  * 100) : 0;

  return (
    <div className="db-page">
      <div className="db-header">
        <div>
          <h1 className="db-welcome">Bonjour, {user?.name?.split(' ')[0]} !</h1>
          <p className="db-sub">Tableau de bord Manager  {department?.name || 'Chargement...'}</p>
        </div>
        <div className="db-date">
          {new Date().toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
        </div>
      </div>

      <div className="db-gauges-grid mgr-gauges-4">
        <Gauge title="Mon Equipe" value={totalEmp} total={null}
          color="#e8533a" colorBg="#ffd0c4" label1="Employes"
          pct1={100} pct2={0} lbl1="Actifs" lbl2="Total"
          onClick={() => navigate('/manager/team')} />
        <Gauge title="Conges en attente" value={pendingL} total={totalLeaves}
          color="#f97316" colorBg="#fed7aa" label1="En attente"
          pct1={pendingLPct} pct2={approvedLPct} lbl1="En attente" lbl2="Approuves"
          onClick={() => navigate('/manager/leaves/pending')} />
        <Gauge title="Conges approuves" value={approvedL} total={totalLeaves}
          color="#22c55e" colorBg="#bbf7d0" label1="Approuves"
          pct1={approvedLPct} pct2={pendingLPct} lbl1="Approuves" lbl2="En attente"
          onClick={() => navigate('/manager/leaves/pending')} />
        <Gauge title="Certificats" value={pendingC} total={totalCerts}
          color="#a855f7" colorBg="#e9d5ff" label1="En attente"
          pct1={pendingCPct} pct2={100 - pendingCPct} lbl1="En attente" lbl2="Traites"
          onClick={() => navigate('/manager/certificates')} />
      </div>

      <div className="db-bottom-row">
        <div className="db-card">
          <div className="db-sec-head">
            <span className="db-sec-title">Conges recents</span>
            <button className="db-sec-link" onClick={() => navigate('/manager/leaves/pending')}>Voir tout</button>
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
                    const name = l.employee ? (l.employee.first_name + ' ' + l.employee.last_name).trim() : '--';
                    return (
                      <tr key={i}>
                        <td><div className="db-emp-cell"><div className="db-emp-av" style={{ background: COLORS[i % COLORS.length] }}>{name.charAt(0)}</div>{name}</div></td>
                        <td>{l.type || '--'}</td>
                        <td>{l.start_date ? new Date(l.start_date).toLocaleDateString('fr-FR') : '--'}</td>
                        <td>{l.end_date   ? new Date(l.end_date).toLocaleDateString('fr-FR')   : '--'}</td>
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
            <button className="db-sec-link" onClick={() => navigate('/manager/team')}>Voir tout</button>
          </div>
          <div className="db-emp-list">
            {team.length === 0
              ? <div className="db-empty">Aucun employe</div>
              : team.slice(0, 6).map((emp, i) => {
                  const name = (emp.first_name + ' ' + emp.last_name).trim() || '--';
                  const photoSrc = emp.photo ? (emp.photo.startsWith('http') ? emp.photo : 'http://localhost:8000' + emp.photo) : null;
                  return (
                    <div key={i} className="db-emp-row">
                      {photoSrc ? <img src={photoSrc} alt={name} className="db-emp-av-img" /> : <div className="db-emp-av" style={{ background: COLORS[i % COLORS.length] }}>{name.charAt(0)}</div>}
                      <div className="db-emp-info">
                        <span className="db-emp-name">{name}</span>
                        <span className="db-emp-dept">{emp.position?.title || emp.department?.name || '--'}</span>
                      </div>
                      <span className={'db-badge ' + (emp.status === 'inactive' ? 'sb-rejected' : 'db-badge-active')}>
                        {emp.status === 'inactive' ? 'Inactif' : 'Actif'}
                      </span>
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

export default ManagerDashboard;
