import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Download,
  Lock,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Settings,
  Trash2,
  Users
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../api.js';

export default function AdminPanel({ onModulesChanged, onSettingsChanged, onExit }) {
  const [token, setToken] = useState(getAdminToken());
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [tab, setTab] = useState('registrants'); // 'registrants' | 'editor' | 'settings' | 'logs'
  const [search, setSearch] = useState('');

  // Editable state
  const [editModules, setEditModules] = useState([]);
  const [selectedModIndex, setSelectedModIndex] = useState(0);
  const [editSettings, setEditSettings] = useState(null);
  const [saveNotice, setSaveNotice] = useState('');

  async function loadDashboard() {
    setLoading(true);
    try {
      const data = await api.adminDashboard();
      setDashboard(data);
      setEditModules(structuredClone(data.modules));
      setEditSettings(structuredClone(data.settings));
    } catch (err) {
      setAdminToken(null);
      setToken(null);
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await api.adminLogin(username, password);
      setAdminToken(res.token);
      setToken(res.token);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleExportCsv() {
    if (!dashboard?.registrants) return;
    const headers = [
      'Nome Completo',
      'Idade',
      'Cidade',
      'Estado',
      'Pais',
      'Filhos',
      'WhatsApp',
      'Verificado 2FA',
      'Login',
      'Respondidas (%)',
      'Acerto (%)',
      'Certificado'
    ];
    const rows = dashboard.registrants.map((r) => [
      r.fullName,
      r.age,
      r.city,
      r.state,
      r.country,
      r.childrenCount,
      r.whatsapp,
      r.verified ? 'Sim' : 'Pendente',
      r.login || '',
      r.progress?.completionPercent ?? 0,
      r.progress?.accuracyPercent ?? 0,
      r.certificate?.code || ''
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscritos-ave-maria-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveModules() {
    setSaveNotice('');
    try {
      const res = await api.adminSaveModules(editModules);
      setSaveNotice(res.message);
      onModulesChanged?.(res.modules);
      await loadDashboard();
    } catch (err) {
      setSaveNotice(`Erro: ${err.message}`);
    }
  }

  async function handleSaveSettings() {
    setSaveNotice('');
    try {
      const res = await api.adminSaveSettings(editSettings);
      setSaveNotice(res.message);
      onSettingsChanged?.(res.settings);
      await loadDashboard();
    } catch (err) {
      setSaveNotice(`Erro: ${err.message}`);
    }
  }

  if (!token) {
    return (
      <div className="container" style={{ padding: '48px 0', maxWidth: 460 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Lock size={22} color="var(--royal)" />
            <h2 style={{ margin: 0, color: 'var(--navy)' }}>Painel do Administrador</h2>
          </div>
          <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: '0.9rem' }}>
            Acesso restrito à equipe do Instituto Ave Maria para gestão dos inscritos, logs e edição
            dos conteúdos e avaliações do curso.
          </p>
          {authError && <div className="feedback-err" style={{ marginBottom: 12 }}>{authError}</div>}
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 12 }}>
            <div className="field">
              <label>Usuário ou E-mail</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="field">
              <label>Senha Administrativa</label>
              <input
                type="password"
                placeholder="Digite a senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              Padrão inicial configurado: usuário <code>admin</code> / senha <code>avemaria2026</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <button type="button" className="btn btn-outline-dark" onClick={onExit}>
                Voltar ao Site
              </button>
              <button type="submit" className="btn btn-navy" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar no Painel'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const currentMod = editModules[selectedModIndex];
  const filteredRegistrants = (dashboard?.registrants || []).filter((r) =>
    `${r.fullName} ${r.city} ${r.state} ${r.whatsapp} ${r.login}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="container" style={{ padding: '28px 0 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, color: 'var(--navy)' }}>Painel do Administrador — Instituto Ave Maria</h1>
          <p style={{ margin: '2px 0 0', color: 'var(--muted)' }}>
            Dados dos pré-inscritos, aprovações, logs WhatsApp/E-mail e edição ao vivo de módulos e questões.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline-dark btn-sm" onClick={onExit}>
            Ver Site Público
          </button>
          <button
            className="btn btn-outline-dark btn-sm"
            onClick={() => {
              setAdminToken(null);
              setToken(null);
            }}
          >
            Sair do Admin
          </button>
        </div>
      </div>

      {/* KPIs */}
      {dashboard?.stats && (
        <div className="cards-grid" style={{ marginBottom: 22 }}>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Total de Inscritos</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>
              {dashboard.stats.totalRegistrants}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#16a34a' }}>
              {dashboard.stats.verifiedRegistrants} verificados via 2FA WhatsApp
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Certificados Emitidos</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--royal)' }}>
              {dashboard.stats.certifiedStudents}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Conclusão 100% e &gt;90% acerto</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Módulos e Questões</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>
              {dashboard.stats.totalModules} módulos
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              {dashboard.stats.totalQuestions} questões totais
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Notificações Disparadas</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>
              {dashboard.stats.totalDispatches}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>WhatsApp Placeholder + E-mail</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        <button className={`btn btn-sm ${tab === 'registrants' ? 'btn-navy' : 'btn-outline-dark'}`} onClick={() => setTab('registrants')}>
          <Users size={16} /> Inscritos ({dashboard?.registrants?.length || 0})
        </button>
        <button className={`btn btn-sm ${tab === 'editor' ? 'btn-navy' : 'btn-outline-dark'}`} onClick={() => setTab('editor')}>
          <BookOpen size={16} /> Editar Conteúdo e Questões
        </button>
        <button className={`btn btn-sm ${tab === 'settings' ? 'btn-navy' : 'btn-outline-dark'}`} onClick={() => setTab('settings')}>
          <Settings size={16} /> Textos e Certificado
        </button>
        <button className={`btn btn-sm ${tab === 'logs' ? 'btn-navy' : 'btn-outline-dark'}`} onClick={() => setTab('logs')}>
          <MessageCircle size={16} /> Logs WhatsApp / E-mail ({dashboard?.notifications?.length || 0})
        </button>
      </div>

      {saveNotice && (
        <div className={saveNotice.startsWith('Erro') ? 'feedback-err' : 'feedback-ok'} style={{ marginBottom: 14 }}>
          {saveNotice}
        </div>
      )}

      {/* TAB 1: REGISTRANTS */}
      {tab === 'registrants' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <input
              placeholder="Buscar por nome, cidade, WhatsApp ou login..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid var(--border)', minWidth: 280 }}
            />
            <button className="btn btn-outline-dark btn-sm" onClick={handleExportCsv}>
              <Download size={16} /> Exportar CSV
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome Completo</th>
                  <th>Idade / Filhos</th>
                  <th>Cidade / UF / País</th>
                  <th>WhatsApp &amp; Login</th>
                  <th>2FA</th>
                  <th>Progresso</th>
                  <th>Certificado</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrants.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>
                      Nenhum inscrito registrado até o momento.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrants.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.fullName}</strong></td>
                      <td>{r.age} anos • {r.childrenCount} filho(s)</td>
                      <td>{r.city} - {r.state} ({r.country})</td>
                      <td>
                        <div>{r.whatsapp}</div>
                        <small style={{ color: 'var(--muted)' }}>Login: {r.login || '—'}</small>
                      </td>
                      <td>{r.verified ? 'Verificado' : 'Pendente'}</td>
                      <td>
                        <div>{r.progress?.completionPercent ?? 0}% respondido</div>
                        <small>Acerto: {r.progress?.accuracyPercent ?? 0}%</small>
                      </td>
                      <td>
                        {r.certificate ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#15803d', fontWeight: 700 }}>
                            <Award size={15} /> {r.certificate.code}
                          </span>
                        ) : (
                          'Em andamento'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COURSE EDITOR */}
      {tab === 'editor' && (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' }}>
          <div className="card" style={{ padding: 14 }}>
            <strong style={{ display: 'block', marginBottom: 10, color: 'var(--navy)' }}>Módulos do Curso</strong>
            {editModules.map((m, idx) => (
              <button
                key={m.id}
                className={`mod-nav-item ${idx === selectedModIndex ? 'active' : ''}`}
                onClick={() => setSelectedModIndex(idx)}
              >
                <span style={{ fontSize: '0.75rem', color: 'var(--royal)', fontWeight: 700 }}>
                  Módulo {m.order}
                </span>
                <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>{m.title}</span>
              </button>
            ))}
            <button
              className="btn btn-outline-dark btn-sm"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => {
                const nextOrder = editModules.length + 1;
                const newMod = {
                  id: `mod-${Date.now()}`,
                  order: nextOrder,
                  badge: `Módulo 0${nextOrder}`,
                  title: `Novo Módulo ${nextOrder}`,
                  subtitle: 'Descrição breve do módulo',
                  duration: '15 min',
                  infographics: [],
                  summary: 'Resumo pedagógico do módulo.',
                  lessons: [{ title: 'Aula 1', content: 'Conteúdo da aula...' }],
                  questions: [1, 2, 3].map((n) => ({
                    id: `q-${Date.now()}-${n}`,
                    prompt: `Questão ${n} do módulo ${nextOrder}`,
                    options: ['Alternativa A', 'Alternativa B', 'Alternativa C'],
                    correctIndex: 0,
                    optionExplanations: [
                      'Correta!',
                      'Incorreta: revise o conteúdo do módulo.',
                      'Incorreta: revise o conteúdo do módulo.'
                    ]
                  }))
                };
                setEditModules([...editModules, newMod]);
                setSelectedModIndex(editModules.length);
              }}
            >
              <Plus size={15} /> Adicionar Módulo
            </button>
          </div>

          {currentMod && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ margin: 0, color: 'var(--navy)' }}>Editando: {currentMod.title}</h3>
                <button className="btn btn-primary" onClick={handleSaveModules}>
                  <Save size={17} /> Salvar Alterações do Curso
                </button>
              </div>

              <div className="form-grid" style={{ marginBottom: 18 }}>
                <div className="field full">
                  <label>Título do Módulo</label>
                  <input
                    value={currentMod.title}
                    onChange={(e) => {
                      const next = [...editModules];
                      next[selectedModIndex].title = e.target.value;
                      setEditModules(next);
                    }}
                  />
                </div>
                <div className="field">
                  <label>Badge / Tag</label>
                  <input
                    value={currentMod.badge}
                    onChange={(e) => {
                      const next = [...editModules];
                      next[selectedModIndex].badge = e.target.value;
                      setEditModules(next);
                    }}
                  />
                </div>
                <div className="field">
                  <label>Duração Estimada</label>
                  <input
                    value={currentMod.duration}
                    onChange={(e) => {
                      const next = [...editModules];
                      next[selectedModIndex].duration = e.target.value;
                      setEditModules(next);
                    }}
                  />
                </div>
                <div className="field full">
                  <label>Subtítulo</label>
                  <input
                    value={currentMod.subtitle}
                    onChange={(e) => {
                      const next = [...editModules];
                      next[selectedModIndex].subtitle = e.target.value;
                      setEditModules(next);
                    }}
                  />
                </div>
                <div className="field full">
                  <label>Síntese do Módulo</label>
                  <textarea
                    rows={3}
                    value={currentMod.summary}
                    onChange={(e) => {
                      const next = [...editModules];
                      next[selectedModIndex].summary = e.target.value;
                      setEditModules(next);
                    }}
                  />
                </div>
              </div>

              <h4 style={{ color: 'var(--navy)', marginBottom: 10 }}>Aulas / Tópicos</h4>
              {(currentMod.lessons || []).map((les, lIdx) => (
                <div key={lIdx} className="question-block">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong>Lição {lIdx + 1}</strong>
                    <button
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => {
                        const next = [...editModules];
                        next[selectedModIndex].lessons.splice(lIdx, 1);
                        setEditModules(next);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="field" style={{ marginBottom: 8 }}>
                    <label>Título da Aula</label>
                    <input
                      value={les.title}
                      onChange={(e) => {
                        const next = [...editModules];
                        next[selectedModIndex].lessons[lIdx].title = e.target.value;
                        setEditModules(next);
                      }}
                    />
                  </div>
                  <div className="field">
                    <label>Conteúdo</label>
                    <textarea
                      rows={3}
                      value={les.content}
                      onChange={(e) => {
                        const next = [...editModules];
                        next[selectedModIndex].lessons[lIdx].content = e.target.value;
                        setEditModules(next);
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                className="btn btn-outline-dark btn-sm"
                style={{ marginBottom: 22 }}
                onClick={() => {
                  const next = [...editModules];
                  next[selectedModIndex].lessons.push({ title: 'Nova Aula', content: '' });
                  setEditModules(next);
                }}
              >
                <Plus size={14} /> Adicionar Lição
              </button>

              <h4 style={{ color: 'var(--navy)', marginBottom: 10 }}>
                Avaliação do Módulo (3 Questões × 3 Alternativas)
              </h4>
              {(currentMod.questions || []).map((q, qIdx) => (
                <div key={q.id || qIdx} className="question-block">
                  <div className="field" style={{ marginBottom: 10 }}>
                    <label>Enunciado da Questão {qIdx + 1}</label>
                    <input
                      value={q.prompt}
                      onChange={(e) => {
                        const next = [...editModules];
                        next[selectedModIndex].questions[qIdx].prompt = e.target.value;
                        setEditModules(next);
                      }}
                    />
                  </div>

                  <div className="field" style={{ marginBottom: 10 }}>
                    <label>Alternativa Correta</label>
                    <select
                      value={q.correctIndex}
                      onChange={(e) => {
                        const next = [...editModules];
                        next[selectedModIndex].questions[qIdx].correctIndex = Number(e.target.value);
                        setEditModules(next);
                      }}
                    >
                      <option value={0}>Alternativa A</option>
                      <option value={1}>Alternativa B</option>
                      <option value={2}>Alternativa C</option>
                    </select>
                  </div>

                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={{ borderTop: '1px dashed var(--border)', paddingTop: 8, marginTop: 8 }}>
                      <div className="field" style={{ marginBottom: 6 }}>
                        <label>Texto Alternativa {['A', 'B', 'C'][optIdx]}</label>
                        <input
                          value={opt}
                          onChange={(e) => {
                            const next = [...editModules];
                            next[selectedModIndex].questions[qIdx].options[optIdx] = e.target.value;
                            setEditModules(next);
                          }}
                        />
                      </div>
                      <div className="field">
                        <label>Explicação ao marcar esta alternativa</label>
                        <input
                          value={q.optionExplanations?.[optIdx] || ''}
                          onChange={(e) => {
                            const next = [...editModules];
                            if (!next[selectedModIndex].questions[qIdx].optionExplanations) {
                              next[selectedModIndex].questions[qIdx].optionExplanations = ['', '', ''];
                            }
                            next[selectedModIndex].questions[qIdx].optionExplanations[optIdx] = e.target.value;
                            setEditModules(next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleSaveModules}>
                  <Save size={17} /> Salvar Alterações do Curso
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SETTINGS */}
      {tab === 'settings' && editSettings && (
        <div className="card" style={{ maxWidth: 820 }}>
          <h3 style={{ margin: '0 0 14px', color: 'var(--navy)' }}>
            Configurações Institucionais e Certificado
          </h3>
          <div className="form-grid">
            <div className="field">
              <label>Nome do Instituto</label>
              <input
                value={editSettings.instituteName}
                onChange={(e) => setEditSettings({ ...editSettings, instituteName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Site Oficial no Certificado</label>
              <input
                value={editSettings.website}
                onChange={(e) => setEditSettings({ ...editSettings, website: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Diretor Signatário</label>
              <input
                value={editSettings.directorName}
                onChange={(e) => setEditSettings({ ...editSettings, directorName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Local no Certificado</label>
              <input
                value={editSettings.cityState}
                onChange={(e) => setEditSettings({ ...editSettings, cityState: e.target.value })}
              />
            </div>
            <div className="field">
              <label>E-mail de Notificação</label>
              <input
                value={editSettings.notifyEmail}
                onChange={(e) => setEditSettings({ ...editSettings, notifyEmail: e.target.value })}
              />
            </div>
            <div className="field">
              <label>WhatsApp Institucional</label>
              <input
                value={editSettings.notifyWhatsappDisplay}
                onChange={(e) => setEditSettings({ ...editSettings, notifyWhatsappDisplay: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>Texto Oficial do Certificado</label>
              <textarea
                rows={4}
                value={editSettings.certificateBodyText}
                onChange={(e) => setEditSettings({ ...editSettings, certificateBodyText: e.target.value })}
              />
            </div>
            <div className="full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={handleSaveSettings}>
                <Save size={17} /> Salvar Configurações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LOGS */}
      {tab === 'logs' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Canal</th>
                <th>Destino</th>
                <th>Categoria</th>
                <th>Conteúdo Disparado</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {(dashboard?.notifications || []).map((n) => (
                <tr key={n.id}>
                  <td>
                    {n.channel === 'email' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: 'var(--royal)' }}>
                        <Mail size={14} /> E-mail
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: '#15803d' }}>
                        <MessageCircle size={14} /> WhatsApp
                      </span>
                    )}
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{n.status}</div>
                  </td>
                  <td>{n.to || n.toPhone}</td>
                  <td><code>{n.category}</code></td>
                  <td style={{ whiteSpace: 'pre-line', maxWidth: 420, fontSize: '0.82rem' }}>{n.message}</td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(n.createdAt).toLocaleString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
