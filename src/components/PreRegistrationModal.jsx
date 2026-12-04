import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  X
} from 'lucide-react';
import { api, setStudentToken } from '../api.js';

export default function PreRegistrationModal({ initialMode = 'register', onClose, onAuthenticated }) {
  const [mode, setMode] = useState(initialMode); // 'register' | 'verify2fa' | 'credentials' | 'login'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-registration fields
  const [form, setForm] = useState({
    fullName: '',
    age: '',
    city: '',
    state: '',
    country: 'Brasil',
    childrenCount: '1',
    whatsapp: ''
  });

  // 2FA state
  const [pendingId, setPendingId] = useState('');
  const [maskedWhatsapp, setMaskedWhatsapp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [waPreview, setWaPreview] = useState(null);

  // Credentials result after 2FA
  const [authPayload, setAuthPayload] = useState(null);

  // Login fields
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  async function handlePreRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.preregister(form);
      setPendingId(res.pendingId);
      setMaskedWhatsapp(res.maskedWhatsapp);
      setWaPreview(res.whatsappPreview);
      setMode('verify2fa');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend2fa() {
    setError('');
    setLoading(true);
    try {
      const res = await api.resend2fa(pendingId);
      setWaPreview(res.whatsappPreview);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2fa(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.verify2fa(pendingId, otpInput);
      setStudentToken(res.token);
      setAuthPayload(res);
      setMode('credentials');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(loginInput, passwordInput);
      setStudentToken(res.token);
      onAuthenticated(res.user, { openTab: 'modules' });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--navy)', fontSize: '1.3rem' }}>
              {mode === 'login'
                ? 'Entrar no Curso Preparatório'
                : mode === 'verify2fa'
                ? 'Verificação em 2 Etapas (WhatsApp)'
                : mode === 'credentials'
                ? 'Pré-Inscrição Confirmada!'
                : 'Pré-Inscrição para o Curso Completo'}
            </h2>
            <p style={{ margin: '2px 0 0', color: 'var(--muted)', fontSize: '0.86rem' }}>
              Instituto Ave Maria — Capacitação com Certificação Homeschool
            </p>
          </div>
          <button className="btn btn-outline-dark btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {(mode === 'register' || mode === 'login') && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-navy' : 'btn-outline-dark'}`}
              onClick={() => {
                setError('');
                setMode('register');
              }}
            >
              Nova Pré-Inscrição
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-navy' : 'btn-outline-dark'}`}
              onClick={() => {
                setError('');
                setMode('login');
              }}
            >
              Já tenho Login e Senha
            </button>
          </div>
        )}

        {error && <div className="feedback-err" style={{ marginBottom: 14 }}>{error}</div>}

        {mode === 'register' && (
          <form onSubmit={handlePreRegister} className="form-grid">
            <div className="field full">
              <label>Nome Completo *</label>
              <input
                required
                placeholder="Ex.: Maria Aparecida da Silva"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Idade *</label>
              <input
                required
                type="number"
                min={16}
                max={110}
                placeholder="Ex.: 36"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Quantidade de Filhos *</label>
              <input
                required
                type="number"
                min={0}
                max={30}
                placeholder="Ex.: 2"
                value={form.childrenCount}
                onChange={(e) => setForm({ ...form, childrenCount: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Cidade *</label>
              <input
                required
                placeholder="Ex.: São Paulo"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Estado *</label>
              <input
                required
                placeholder="Ex.: SP"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>

            <div className="field">
              <label>País *</label>
              <input
                required
                placeholder="Brasil"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Telefone com WhatsApp *</label>
              <input
                required
                placeholder="(16) 99999-9999"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>

            <div className="full" style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              Faremos uma verificação em 2 etapas no WhatsApp informado (simulação placeholder ativa) e
              enviaremos seu login e senha de acesso ao curso completo.
            </div>

            <div className="full" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <ShieldCheck size={18} />
                {loading ? 'Enviando código...' : 'Enviar Código 2FA para WhatsApp'}
              </button>
            </div>
          </form>
        )}

        {mode === 'verify2fa' && (
          <div>
            <p style={{ margin: '0 0 10px' }}>
              Enviamos um código de verificação de 6 dígitos para o WhatsApp{' '}
              <strong>{maskedWhatsapp}</strong>. Digite abaixo para validar a veracidade do número.
            </p>

            {waPreview && (
              <div className="wa-sim-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MessageCircle size={16} /> WhatsApp Placeholder (Simulador de Recebimento)
                  </strong>
                  <span style={{ fontSize: '0.76rem', color: '#15803d' }}>{waPreview.toPhone}</span>
                </div>
                <div style={{ whiteSpace: 'pre-line', color: '#14532d' }}>{waPreview.message}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {waPreview.metadata?.otpCode && (
                    <button
                      type="button"
                      className="btn btn-whatsapp btn-sm"
                      onClick={() => setOtpInput(waPreview.metadata.otpCode)}
                    >
                      Usar código {waPreview.metadata.otpCode}
                    </button>
                  )}
                  {waPreview.waUrl && (
                    <a
                      href={waPreview.waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-dark btn-sm"
                    >
                      <ExternalLink size={14} /> Abrir link wa.me
                    </a>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleVerify2fa} style={{ display: 'grid', gap: 12 }}>
              <div className="field">
                <label>Código de Verificação (6 dígitos)</label>
                <input
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  style={{ fontSize: '1.25rem', letterSpacing: '0.25em', textAlign: 'center', fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={handleResend2fa} disabled={loading}>
                  <RefreshCw size={14} /> Reenviar Código
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <CheckCircle2 size={18} />
                  {loading ? 'Validando...' : 'Confirmar WhatsApp e Receber Acesso'}
                </button>
              </div>
            </form>
          </div>
        )}

        {mode === 'credentials' && authPayload && (
          <div>
            <div className="feedback-ok" style={{ marginBottom: 14 }}>
              <strong>Verificação concluída!</strong> Seus dados cadastrais foram enviados para{' '}
              <strong>contato@samhs.com.br</strong> e para o WhatsApp oficial{' '}
              <strong>16 99234-4682</strong> (<code>https://wa.me/5516992344682</code>).
            </div>

            <div className="card" style={{ background: 'var(--sky)', borderColor: '#bfd4f2', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--navy)' }}>
                <KeyRound size={18} />
                <strong>Credenciais enviadas ao seu WhatsApp (Placeholder)</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Login:</span>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--navy)' }}>
                    {authPayload.generatedCredentials.login}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Senha Provisória:</span>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--navy)' }}>
                    {authPayload.generatedCredentials.password}
                  </div>
                </div>
              </div>
            </div>

            {authPayload.dispatches?.studentWhatsapp && (
              <div className="wa-sim-box">
                <strong style={{ color: '#166534' }}>Mensagem recebida no seu WhatsApp (Simulação):</strong>
                <div style={{ whiteSpace: 'pre-line', marginTop: 6 }}>
                  {authPayload.dispatches.studentWhatsapp.message}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 16 }}>
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={() => {
                  onAuthenticated(authPayload.user, { openTab: 'profile' });
                  onClose();
                }}
              >
                Alterar Login, Senha ou Dados
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onAuthenticated(authPayload.user, { openTab: 'modules' });
                  onClose();
                }}
              >
                Iniciar o Curso Agora
              </button>
            </div>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label>Login ou Número de WhatsApp</label>
              <input
                required
                placeholder="Ex.: maria.silva ou 16999999999"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Senha</label>
              <input
                required
                type="password"
                placeholder="Digite sua senha"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar na Área do Aluno'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
