import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  MessageCircle,
  RefreshCw,
  Save,
  UserCog,
  X
} from 'lucide-react';
import { api } from '../api.js';

export default function CourseWorkspace({
  modules = [],
  loadingModules = false,
  bootstrapError = '',
  onRetryBootstrap,
  user,
  initialModuleId,
  initialTab = 'modules',
  onUserUpdated,
  onOpenPreReg,
  onOpenCertificate
}) {
  const safeModules = Array.isArray(modules) ? modules : [];
  const [activeTab, setActiveTab] = useState(initialTab); // 'modules' | 'profile' | 'whatsapp'
  const [activeModuleId, setActiveModuleId] = useState(initialModuleId || safeModules[0]?.id || 'mod-1');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [zoomImage, setZoomImage] = useState(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    age: '',
    city: '',
    state: '',
    country: '',
    childrenCount: '',
    whatsapp: '',
    login: '',
    newPassword: ''
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (initialModuleId) {
      setActiveModuleId(initialModuleId);
      setActiveTab('modules');
    }
  }, [initialModuleId]);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        age: String(user.age ?? ''),
        city: user.city || '',
        state: user.state || '',
        country: user.country || 'Brasil',
        childrenCount: String(user.childrenCount ?? '1'),
        whatsapp: user.whatsapp || '',
        login: user.login || '',
        newPassword: ''
      });

      // Restore previous submitted answers and feedback per module
      const restoredAnswers = {};
      const restoredFeedback = {};
      (user.progress?.perModule || []).forEach((pm) => {
        if (pm.lastSubmission?.answers) {
          restoredAnswers[pm.moduleId] = pm.lastSubmission.answers;
        }
        if (pm.lastSubmission?.results) {
          restoredFeedback[pm.moduleId] = {
            score: pm.lastSubmission.score,
            total: pm.lastSubmission.total,
            results: pm.lastSubmission.results
          };
        }
      });
      setSelectedAnswers((prev) => ({ ...restoredAnswers, ...prev }));
      setQuizFeedback((prev) => ({ ...restoredFeedback, ...prev }));
    }
  }, [user]);

  const currentMod = safeModules.find((m) => m.id === activeModuleId) || safeModules[0];
  const progress = user?.progress || {
    totalQuestions: safeModules.reduce((a, m) => a + (m.questions?.length || 0), 0),
    answeredCount: 0,
    correctCount: 0,
    completionPercent: 0,
    accuracyPercent: 0,
    isCompletedWithMastery: false,
    perModule: []
  };

  const currentModAnswers = selectedAnswers[currentMod?.id] || [-1, -1, -1];
  const currentModFeedback = quizFeedback[currentMod?.id] || null;

  function selectOption(qIdx, optIdx) {
    setQuizError('');
    setSelectedAnswers((prev) => {
      const existing = prev[currentMod.id] ? [...prev[currentMod.id]] : currentMod.questions.map(() => -1);
      existing[qIdx] = optIdx;
      return { ...prev, [currentMod.id]: existing };
    });
  }

  async function handleSubmitQuiz() {
    if (!user) {
      onOpenPreReg();
      return;
    }
    const qs = currentMod.questions || [];
    const ans = selectedAnswers[currentMod.id] || [];
    if (ans.length !== qs.length || ans.some((v) => typeof v !== 'number' || v < 0)) {
      setQuizError('Por favor, responda todas as 3 questões antes de enviar a avaliação.');
      return;
    }

    setQuizError('');
    setSubmittingQuiz(true);
    try {
      const res = await api.submitQuiz(currentMod.id, ans);
      setQuizFeedback((prev) => ({
        ...prev,
        [currentMod.id]: {
          score: res.moduleScore,
          total: res.moduleTotal,
          results: res.results
        }
      }));
      onUserUpdated(res.user, res.qrDataUrl);
    } catch (err) {
      setQuizError(err.message);
    } finally {
      setSubmittingQuiz(false);
    }
  }

  function handleResetQuiz() {
    setQuizError('');
    setQuizFeedback((prev) => {
      const copy = { ...prev };
      delete copy[currentMod.id];
      return copy;
    });
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentMod.id]: (currentMod.questions || []).map(() => -1)
    }));
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await api.updateMe(profileForm);
      onUserUpdated(res.user);
      setProfileForm((prev) => ({ ...prev, newPassword: '' }));
      setProfileMsg(res.message);
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="container">
      {/* Top celebration / completion banner */}
      {user && progress.isCompletedWithMastery && user.certificate && (
        <div
          className="card"
          style={{
            marginTop: 22,
            background: 'linear-gradient(135deg, #ecfdf5, #fef9c3)',
            borderColor: '#86efac',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <h2 style={{ margin: '0 0 4px', color: '#065f46', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={24} color="#b45309" />
              PARABÉNS, {user.fullName}! Curso 100% Concluído com {progress.accuracyPercent}% de Acerto!
            </h2>
            <p style={{ margin: 0, color: '#14532d' }}>
              Você atingiu a excelência exigida (&gt; 90% de acerto). Seu Certificado de Conclusão foi
              gerado com QR Code e enviado para seu WhatsApp (placeholder) e para contato@samhs.com.br.
            </p>
          </div>
          <button className="btn btn-primary" onClick={onOpenCertificate}>
            <Award size={18} /> Ver e Baixar Certificado
          </button>
        </div>
      )}

      {/* Workspace Tabs */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
        <button
          className={`btn btn-sm ${activeTab === 'modules' ? 'btn-navy' : 'btn-outline-dark'}`}
          onClick={() => setActiveTab('modules')}
        >
          <BookOpen size={16} /> Módulos do Curso ({safeModules.length})
        </button>
        {user && (
          <>
            <button
              className={`btn btn-sm ${activeTab === 'profile' ? 'btn-navy' : 'btn-outline-dark'}`}
              onClick={() => setActiveTab('profile')}
            >
              <UserCog size={16} /> Meus Dados / Alterar Login e Senha
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'whatsapp' ? 'btn-navy' : 'btn-outline-dark'}`}
              onClick={() => setActiveTab('whatsapp')}
            >
              <MessageCircle size={16} /> WhatsApp Placeholder ({user.whatsappInbox?.length || 0})
            </button>
            {user.certificate && (
              <button className="btn btn-sm btn-primary" onClick={onOpenCertificate}>
                <Award size={16} /> Meu Certificado ({user.certificate.code})
              </button>
            )}
          </>
        )}
      </div>

      {activeTab === 'modules' && loadingModules && safeModules.length === 0 && (
        <div className="card" style={{ margin: '24px 0 60px', textAlign: 'center', padding: 36 }}>
          <strong style={{ color: 'var(--navy)' }}>Carregando os módulos do curso...</strong>
        </div>
      )}

      {activeTab === 'modules' && !loadingModules && safeModules.length === 0 && (
        <div className="card" style={{ margin: '24px 0 60px', maxWidth: 640 }}>
          <h2 style={{ color: 'var(--crimson)', marginTop: 0 }}>Não foi possível carregar os módulos</h2>
          <p style={{ color: 'var(--muted)' }}>
            {bootstrapError || 'Nenhum módulo foi retornado pelo servidor.'}
          </p>
          {onRetryBootstrap && (
            <button className="btn btn-primary" onClick={onRetryBootstrap}>
              <RefreshCw size={16} /> Tentar Carregar Novamente
            </button>
          )}
        </div>
      )}

      {activeTab === 'modules' && currentMod && (
        <div className="course-shell">
          {/* SIDEBAR: TODOS OS MÓDULOS VISÍVEIS + PROGRESSO */}
          <aside className="sidebar-panel">
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, color: 'var(--navy)' }}>
                <span>Progresso Geral</span>
                <span>{progress.answeredCount}/{progress.totalQuestions} questões</span>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${progress.completionPercent}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--muted)' }}>
                <span>Acerto global: <strong>{progress.accuracyPercent}%</strong></span>
                <span>Meta: &gt; 90%</span>
              </div>
              {!user && (
                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', marginTop: 10 }}
                  onClick={onOpenPreReg}
                >
                  Fazer Pré-Inscrição para Salvar e Certificar
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
              Todos os Módulos Visíveis
            </div>

            {safeModules.map((mod) => {
              const modStat = (progress.perModule || []).find((p) => p.moduleId === mod.id);
              const isActive = mod.id === currentMod.id;
              return (
                <button
                  key={mod.id}
                  className={`mod-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveModuleId(mod.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--royal)' }}>
                      Módulo {mod.order}
                    </span>
                    {modStat?.completed ? (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: modStat.accuracyPercent >= 90 ? '#15803d' : '#b45309'
                        }}
                      >
                        {modStat.correct}/{modStat.total} acertos
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{mod.duration}</span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy)' }}>
                    {mod.title}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* CONTEÚDO DO MÓDULO + AVALIAÇÃO */}
          <main>
            <div className="card">
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--royal)', background: 'var(--sky)', padding: '4px 10px', borderRadius: 999 }}>
                  {currentMod.badge} • {currentMod.duration}
                </span>
                <h1 style={{ margin: '10px 0 6px', color: 'var(--navy)', fontSize: '1.65rem' }}>
                  {currentMod.title}
                </h1>
                <p style={{ margin: 0, color: 'var(--muted)' }}>{currentMod.subtitle}</p>
              </div>

              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <strong style={{ color: 'var(--navy)' }}>Síntese do Módulo:</strong>
                <p style={{ margin: '6px 0 0', color: '#1e3a8a' }}>{currentMod.summary}</p>
              </div>

              {/* Infográficos do Módulo */}
              {currentMod.infographics?.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <h3 style={{ margin: '0 0 10px', color: 'var(--navy)', fontSize: '1.05rem' }}>
                    Material Visual de Apoio (clique para ampliar)
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                    {currentMod.infographics.map((imgSrc) => (
                      <img
                        key={imgSrc}
                        src={imgSrc}
                        alt={currentMod.title}
                        onClick={() => setZoomImage(imgSrc)}
                        style={{
                          width: '100%',
                          height: 155,
                          objectFit: 'cover',
                          objectPosition: 'top',
                          borderRadius: 10,
                          border: '1px solid var(--border)',
                          cursor: 'zoom-in'
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Aulas do Módulo */}
              <h3 style={{ margin: '0 0 12px', color: 'var(--navy)' }}>Conteúdo Estruturado</h3>
              {(currentMod.lessons || []).map((lesson, lIdx) => (
                <div key={lIdx} className="lesson-box">
                  <strong style={{ display: 'block', color: 'var(--navy)', marginBottom: 6 }}>
                    {lesson.title}
                  </strong>
                  <div>{lesson.content}</div>
                </div>
              ))}
            </div>

            {/* AVALIAÇÃO AO FINAL DO MÓDULO (3 questões × 3 alternativas) */}
            <div className="quiz-wrapper">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#9c7219', background: 'var(--gold-light)', padding: '4px 10px', borderRadius: 999 }}>
                    Convite à Avaliação do Módulo {currentMod.order}
                  </span>
                  <h2 style={{ margin: '8px 0 4px', color: 'var(--navy)', fontSize: '1.3rem' }}>
                    Avaliação de Conhecimentos (3 Questões • 3 Alternativas)
                  </h2>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                    Responda no seu ritmo. Você pode refazer esta avaliação quantas vezes desejar até
                    alcançar mais de 90% de acerto no curso completo.
                  </p>
                </div>

                {currentModFeedback && (
                  <div
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      fontWeight: 700,
                      background: currentModFeedback.score === currentModFeedback.total ? 'var(--emerald-bg)' : '#fef3c7',
                      color: currentModFeedback.score === currentModFeedback.total ? '#065f46' : '#92400e'
                    }}
                  >
                    Resultado: {currentModFeedback.score}/{currentModFeedback.total} acertos
                  </div>
                )}
              </div>

              {(currentMod.questions || []).map((q, qIdx) => {
                const chosen = currentModAnswers[qIdx];
                const qResult = currentModFeedback?.results?.[qIdx];
                return (
                  <div key={q.id} className="question-block">
                    <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 8 }}>
                      {qIdx + 1}. {q.prompt}
                    </div>

                    {q.options.map((optText, optIdx) => {
                      const letter = ['A', 'B', 'C'][optIdx] || String(optIdx + 1);
                      const isSelected = chosen === optIdx;
                      return (
                        <label
                          key={optIdx}
                          className={`option-label ${isSelected ? 'selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name={`${currentMod.id}-q-${qIdx}`}
                            checked={isSelected}
                            onChange={() => selectOption(qIdx, optIdx)}
                            style={{ marginTop: 4 }}
                          />
                          <span>
                            <strong>{letter})</strong> {optText}
                          </span>
                        </label>
                      );
                    })}

                    {qResult && (
                      <div className={qResult.isCorrect ? 'feedback-ok' : 'feedback-err'}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                          {qResult.isCorrect ? (
                            <>
                              <CheckCircle2 size={16} /> Resposta Correta!
                            </>
                          ) : (
                            <>
                              <AlertCircle size={16} /> Por que esta resposta está incorreta:
                            </>
                          )}
                        </div>
                        <div>{qResult.explanation}</div>
                      </div>
                    )}
                  </div>
                );
              })}

              {quizError && <div className="feedback-err" style={{ marginBottom: 14 }}>{quizError}</div>}

              {currentModFeedback && currentModFeedback.score < currentModFeedback.total && (
                <div
                  className="card"
                  style={{
                    background: '#fffbeb',
                    borderColor: '#fde68a',
                    marginBottom: 16,
                    padding: 14
                  }}
                >
                  <strong style={{ color: '#92400e' }}>Convite para Refazer a Avaliação:</strong>{' '}
                  <span style={{ color: '#78350f' }}>
                    Você acertou {currentModFeedback.score} de {currentModFeedback.total}. Leia as
                    explicações acima sobre os erros e clique em <strong>Refazer Avaliação</strong> para
                    elevar sua nota rumo aos &gt; 90% de conclusão!
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmitQuiz}
                    disabled={submittingQuiz}
                  >
                    {submittingQuiz
                      ? 'Corrigindo...'
                      : user
                      ? 'Enviar Respostas da Avaliação'
                      : 'Fazer Pré-Inscrição / Entrar para Avaliar'}
                  </button>
                  {currentModFeedback && (
                    <button className="btn btn-outline-dark" onClick={handleResetQuiz}>
                      <RefreshCw size={16} /> Refazer Avaliação deste Módulo
                    </button>
                  )}
                </div>

                {/* Next Module quick button */}
                {currentMod.order < safeModules.length && (
                  <button
                    className="btn btn-navy btn-sm"
                    onClick={() => {
                      const next = safeModules.find((m) => m.order === currentMod.order + 1) || safeModules[currentMod.order];
                      if (next) {
                        setActiveModuleId(next.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                  >
                    Ir para Próximo Módulo →
                  </button>
                )}
              </div>
            </div>
          </main>
        </div>
      )}

      {/* TAB: ALTERAR DADOS, LOGIN E SENHA */}
      {activeTab === 'profile' && user && (
        <div className="card" style={{ margin: '24px 0 60px', maxWidth: 760 }}>
          <h2 style={{ margin: '0 0 6px', color: 'var(--navy)' }}>Alterar Login, Senha e Dados Cadastrais</h2>
          <p style={{ margin: '0 0 18px', color: 'var(--muted)' }}>
            Personalize seu acesso enviado originalmente pelo WhatsApp e mantenha seus dados atualizados para emissão do certificado.
          </p>

          {profileMsg && <div className="feedback-ok" style={{ marginBottom: 14 }}>{profileMsg}</div>}
          {profileErr && <div className="feedback-err" style={{ marginBottom: 14 }}>{profileErr}</div>}

          <form onSubmit={handleSaveProfile} className="form-grid">
            <div className="field full">
              <label>Nome Completo (como aparecerá no Certificado)</label>
              <input
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Login de Acesso</label>
              <input
                required
                value={profileForm.login}
                onChange={(e) => setProfileForm({ ...profileForm, login: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Nova Senha (deixe em branco para manter)</label>
              <input
                type="password"
                placeholder="Mínimo 4 caracteres"
                value={profileForm.newPassword}
                onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Idade</label>
              <input
                type="number"
                value={profileForm.age}
                onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Quantidade de Filhos</label>
              <input
                type="number"
                value={profileForm.childrenCount}
                onChange={(e) => setProfileForm({ ...profileForm, childrenCount: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Cidade</label>
              <input
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Estado</label>
              <input
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
              />
            </div>

            <div className="field">
              <label>País</label>
              <input
                value={profileForm.country}
                onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
              />
            </div>

            <div className="field">
              <label>WhatsApp</label>
              <input
                value={profileForm.whatsapp}
                onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
              />
            </div>

            <div className="full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <Save size={17} />
                {savingProfile ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB: WHATSAPP PLACEHOLDER INBOX */}
      {activeTab === 'whatsapp' && user && (
        <div className="card" style={{ margin: '24px 0 60px', maxWidth: 820 }}>
          <h2 style={{ margin: '0 0 6px', color: 'var(--navy)' }}>
            Caixa de Mensagens WhatsApp (Modo Placeholder)
          </h2>
          <p style={{ margin: '0 0 18px', color: 'var(--muted)' }}>
            Visualização das mensagens disparadas para o seu WhatsApp <strong>{user.whatsapp}</strong>{' '}
            (código 2FA, login/senha e certificado).
          </p>

          {(user.whatsappInbox || []).length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>Nenhuma mensagem registrada.</p>
          ) : (
            user.whatsappInbox.map((msg) => (
              <div key={msg.id} className="wa-sim-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#166534', marginBottom: 6 }}>
                  <strong>{msg.category}</strong>
                  <span>{new Date(msg.createdAt).toLocaleString('pt-BR')}</span>
                </div>
                <div style={{ whiteSpace: 'pre-line', color: '#14532d' }}>{msg.message}</div>
              </div>
            ))
          )}
        </div>
      )}

      {zoomImage && (
        <div className="modal-backdrop" onClick={() => setZoomImage(null)}>
          <div className="modal-card" style={{ width: 'min(880px, 95vw)', padding: 14 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
              <button className="btn btn-outline-dark btn-sm" onClick={() => setZoomImage(null)}>
                <X size={16} /> Fechar
              </button>
            </div>
            <img src={zoomImage} alt="Infográfico" style={{ width: '100%', maxHeight: '78vh', objectFit: 'contain' }} />
          </div>
        </div>
      )}
    </div>
  );
}
