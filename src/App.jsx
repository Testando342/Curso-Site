import React, { useEffect, useState } from 'react';
import { Award, BookOpen, LogIn, LogOut, MessageCircle, Shield, Sparkles } from 'lucide-react';
import { api, getStudentToken, setStudentToken } from './api.js';
import LandingView from './components/LandingView.jsx';
import PreRegistrationModal from './components/PreRegistrationModal.jsx';
import CourseWorkspace from './components/CourseWorkspace.jsx';
import CertificateView from './components/CertificateView.jsx';
import AdminPanel from './components/AdminPanel.jsx';

export default function App() {
  const [settings, setSettings] = useState(null);
  const [modules, setModules] = useState([]);
  const [user, setUser] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [view, setView] = useState('landing'); // 'landing' | 'course' | 'certificate' | 'admin' | 'verify'
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [courseTab, setCourseTab] = useState('modules');

  // Auth / Pre-reg modal
  const [authModalMode, setAuthModalMode] = useState(null); // null | 'register' | 'login'

  // Public verification state (/?verify=CODE)
  const [publicCertData, setPublicCertData] = useState(null);
  const [verifyError, setVerifyError] = useState('');

  useEffect(() => {
    async function init() {
      const boot = await api.bootstrap();
      setSettings(boot.settings);
      setModules(boot.modules);

      const params = new URLSearchParams(window.location.search);
      const pathVerifyMatch = window.location.pathname.match(/^\/verificar\/([^/]+)/i);
      const verifyCode = params.get('verify') || (pathVerifyMatch ? decodeURIComponent(pathVerifyMatch[1]) : null);
      if (verifyCode) {
        setView('verify');
        try {
          const verified = await api.verifyCertificate(verifyCode);
          setPublicCertData(verified);
        } catch (err) {
          setVerifyError(err.message);
        }
        return;
      }

      if (window.location.pathname === '/admin') {
        setView('admin');
      }

      if (getStudentToken()) {
        try {
          const me = await api.me();
          setUser(me.user);
          setQrDataUrl(me.qrDataUrl);
        } catch {
          setStudentToken(null);
        }
      }
    }
    init();
  }, []);

  function handleUserAuthenticated(authenticatedUser, opts = {}) {
    setUser(authenticatedUser);
    setCourseTab(opts.openTab || 'modules');
    setView('course');
  }

  function handleUserUpdated(updatedUser, nextQr = null) {
    setUser(updatedUser);
    if (nextQr) setQrDataUrl(nextQr);
  }

  function handleGoToCourse(modId = null) {
    if (modId) setSelectedModuleId(modId);
    setCourseTab('modules');
    setView('course');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div>
      {/* TOP BAR */}
      <header className="topbar no-print">
        <div className="container topbar-inner">
          <div
            className="brand-group"
            onClick={() => {
              window.history.replaceState({}, '', '/');
              setView('landing');
            }}
          >
            <img src="/assets/logos/ave-maria-branco.png" alt="Instituto Ave Maria" />
            <div>
              <div className="brand-title">Instituto Ave Maria</div>
              <div className="brand-sub">Homeschool • Ecossistema Educacional</div>
            </div>
          </div>

          <div className="nav-actions">
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                window.history.replaceState({}, '', '/');
                setView('landing');
              }}
            >
              Apresentação &amp; Preços
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => handleGoToCourse()}>
              <BookOpen size={15} /> Curso em Módulos
            </button>

            {user ? (
              <>
                {user.certificate && (
                  <button className="btn btn-primary btn-sm" onClick={() => setView('certificate')}>
                    <Award size={15} /> Certificado
                  </button>
                )}
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setCourseTab('profile');
                    setView('course');
                  }}
                >
                  Olá, {user.fullName.split(' ')[0]}
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  title="Sair"
                  onClick={() => {
                    setStudentToken(null);
                    setUser(null);
                    setQrDataUrl(null);
                    setView('landing');
                  }}
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-outline btn-sm" onClick={() => setAuthModalMode('login')}>
                  <LogIn size={15} /> Entrar
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => setAuthModalMode('register')}>
                  <Sparkles size={15} /> Pré-Inscrição
                </button>
              </>
            )}

            <button className="btn btn-outline btn-sm" onClick={() => setView('admin')}>
              <Shield size={15} /> Admin
            </button>
          </div>
        </div>
      </header>

      {/* BODY */}
      {view === 'landing' && (
        <LandingView
          settings={settings}
          modules={modules}
          user={user}
          onOpenPreReg={() => setAuthModalMode('register')}
          onOpenLogin={() => setAuthModalMode('login')}
          onGoToCourse={handleGoToCourse}
        />
      )}

      {view === 'course' && (
        <CourseWorkspace
          modules={modules}
          user={user}
          initialModuleId={selectedModuleId}
          initialTab={courseTab}
          onUserUpdated={handleUserUpdated}
          onOpenPreReg={() => setAuthModalMode('register')}
          onOpenCertificate={() => setView('certificate')}
        />
      )}

      {view === 'certificate' && user?.certificate && (
        <CertificateView
          certificate={user.certificate}
          settings={settings}
          qrDataUrl={qrDataUrl}
          onBack={() => setView('course')}
        />
      )}

      {view === 'verify' && (
        <div>
          {verifyError ? (
            <div className="container" style={{ padding: '48px 0', maxWidth: 560 }}>
              <div className="card">
                <h2 style={{ color: 'var(--crimson)', marginTop: 0 }}>Verificação de Certificado</h2>
                <p>{verifyError}</p>
                <button
                  className="btn btn-navy"
                  onClick={() => {
                    window.history.replaceState({}, '', '/');
                    setView('landing');
                  }}
                >
                  Ir para a Página Inicial
                </button>
              </div>
            </div>
          ) : publicCertData ? (
            <CertificateView
              certificate={publicCertData.certificate}
              settings={publicCertData.settings}
              qrDataUrl={publicCertData.qrDataUrl}
              isPublicVerification
              onBack={() => {
                window.history.replaceState({}, '', '/');
                setView('landing');
              }}
            />
          ) : (
            <div className="container" style={{ padding: '48px 0' }}>Validando certificado...</div>
          )}
        </div>
      )}

      {view === 'admin' && (
        <AdminPanel
          onModulesChanged={(updated) => setModules(updated)}
          onSettingsChanged={(updated) => setSettings(updated)}
          onExit={() => {
            window.history.replaceState({}, '', '/');
            setView('landing');
          }}
        />
      )}

      {/* FOOTER */}
      <footer
        className="no-print"
        style={{
          background: '#071226',
          color: '#94a3b8',
          padding: '22px 0',
          fontSize: '0.84rem',
          borderTop: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span>
            © {new Date().getFullYear()} Instituto Ave Maria — www.avemariaeducacional.com.br — São Paulo SP
          </span>
          <span>Contato: contato@samhs.com.br • WhatsApp: (16) 99234-4682</span>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      <a
        className="floating-wa no-print"
        href={settings?.links?.whatsapp || 'https://wa.me/5516992344682'}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={20} /> Fale no WhatsApp
      </a>

      {/* Auth Modal */}
      {authModalMode && (
        <PreRegistrationModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={handleUserAuthenticated}
        />
      )}
    </div>
  );
}
