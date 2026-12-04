import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './index.js';
import { readDb, writeDb } from './db.js';
import { INITIAL_MODULES } from './seedCourse.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '../data/db.json');

async function req(baseUrl, route, options = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, headers: res.headers, data };
}

async function run() {
  // Backup existing db.json if present so test leaves workspace clean
  const hadDb = fs.existsSync(DB_PATH);
  const backupRaw = hadDb ? fs.readFileSync(DB_PATH, 'utf8') : null;
  if (hadDb) fs.unlinkSync(DB_PATH);

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    // 1. Bootstrap & assets check
    const boot = await req(baseUrl, '/api/bootstrap');
    assert.equal(boot.status, 200);
    assert.equal(boot.data.modules.length, 6, 'Deve possuir 6 módulos visíveis');
    for (const mod of boot.data.modules) {
      assert.equal(mod.questions.length, 3, `Módulo ${mod.id} deve ter 3 questões`);
      for (const q of mod.questions) {
        assert.equal(q.options.length, 3, `Questão ${q.id} deve ter 3 alternativas`);
        assert.equal(q.correctIndex, undefined, 'Bootstrap público não deve vazar correctIndex');
      }
    }
    assert.equal(boot.data.settings.notifyEmail, 'contato@samhs.com.br');
    assert.equal(boot.data.settings.links.youtube, 'https://www.youtube.com/@avemariaeducacional6107');

    // Static assets & PDF check
    const pdfRes = await fetch(`${baseUrl}/ENCCEJA%20-%20Filosofia.pdf`);
    assert.equal(pdfRes.status, 200, 'PDF anexo deve estar acessível');
    const logoRes = await fetch(`${baseUrl}/assets/logos/ave-maria-azul.png`);
    assert.equal(logoRes.status, 200, 'Logo Instituto Ave Maria deve estar acessível');

    // 2. Pré-inscrição & 2FA WhatsApp Placeholder
    const pre = await req(baseUrl, '/api/preregister', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Ana Paula Ferreira',
        age: 38,
        city: 'Ribeirão Preto',
        state: 'SP',
        country: 'Brasil',
        childrenCount: 2,
        whatsapp: '(16) 99123-4567'
      })
    });
    assert.equal(pre.status, 200);
    assert.ok(pre.data.pendingId);
    const otpCode = pre.data.whatsappPreview?.metadata?.otpCode;
    assert.match(otpCode, /^\d{6}$/, 'Deve gerar código 2FA de 6 dígitos');

    // Wrong OTP must fail
    const badOtp = await req(baseUrl, '/api/verify-2fa', {
      method: 'POST',
      body: JSON.stringify({ pendingId: pre.data.pendingId, code: '000000' })
    });
    assert.equal(badOtp.status, 400);

    // Valid OTP confirms 2FA, sends credentials + lead to contato@samhs.com.br & 16 99234-4682
    const okOtp = await req(baseUrl, '/api/verify-2fa', {
      method: 'POST',
      body: JSON.stringify({ pendingId: pre.data.pendingId, code: otpCode })
    });
    assert.equal(okOtp.status, 200);
    assert.ok(okOtp.data.token);
    assert.ok(okOtp.data.generatedCredentials.login);
    assert.ok(okOtp.data.generatedCredentials.password);
    assert.equal(okOtp.data.dispatches.instituteEmail.to, 'contato@samhs.com.br');
    assert.equal(okOtp.data.dispatches.instituteWhatsapp.toPhone, '16 99234-4682');

    // 3. Alterar login, senha e dados pessoais e logar novamente
    const token = okOtp.data.token;
    const upd = await req(baseUrl, '/api/me', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        fullName: 'Ana Paula Ferreira Santos',
        age: 39,
        city: 'Campinas',
        state: 'SP',
        country: 'Brasil',
        childrenCount: 3,
        whatsapp: '(16) 99123-4567',
        login: 'ana.paula.sp',
        newPassword: 'NovaSenha2026'
      })
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.data.user.login, 'ana.paula.sp');
    assert.equal(upd.data.user.childrenCount, 3);

    const loginRes = await req(baseUrl, '/api/login', {
      method: 'POST',
      body: JSON.stringify({ login: 'ana.paula.sp', password: 'NovaSenha2026' })
    });
    assert.equal(loginRes.status, 200);
    const activeToken = loginRes.data.token;

    // 4. Quiz wrong answers -> explanation per wrong answer & no certificate yet
    const mod1Wrong = await req(baseUrl, '/api/quiz/mod-1', {
      method: 'POST',
      headers: { Authorization: `Bearer ${activeToken}` },
      body: JSON.stringify({ answers: [0, 1, 0] }) // all wrong for mod-1 (correct: [1, 0, 1])
    });
    assert.equal(mod1Wrong.status, 200);
    assert.equal(mod1Wrong.data.moduleScore, 0);
    assert.equal(mod1Wrong.data.results.every((r) => !r.isCorrect && r.explanation.includes('Incorreta')), true);
    assert.equal(mod1Wrong.data.user.certificate, null);

    // Retake mod-1 with all right answers, and complete modules 2..6 achieving 17/18 (~94.4% > 90%)
    for (let i = 0; i < INITIAL_MODULES.length; i += 1) {
      const m = INITIAL_MODULES[i];
      const answers = m.questions.map((q, qIdx) => {
        // Deliberately get 1 question wrong in mod-2 so total is 17/18 = 94.4%
        if (m.id === 'mod-2' && qIdx === 2) return (q.correctIndex + 1) % 3;
        return q.correctIndex;
      });
      const sub = await req(baseUrl, `/api/quiz/${m.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
        body: JSON.stringify({ answers })
      });
      assert.equal(sub.status, 200);
      if (i === INITIAL_MODULES.length - 1) {
        assert.equal(sub.data.newlyCertified, true, 'Deve certificar ao concluir 100% com >90% acerto');
        assert.ok(sub.data.user.certificate?.code, 'Deve gerar código do certificado');
        assert.ok(sub.data.qrDataUrl?.startsWith('data:image/png;base64,'), 'Deve gerar QR Code PNG');
        assert.equal(sub.data.user.certificate.studentName, 'Ana Paula Ferreira Santos');
        assert.equal(sub.data.user.progress.completionPercent, 100);
        assert.ok(sub.data.user.progress.accuracyPercent > 90);
      }
    }

    // 5. Public QR Code certificate verification
    const meRes = await req(baseUrl, '/api/me', {
      headers: { Authorization: `Bearer ${activeToken}` }
    });
    const certCode = meRes.data.user.certificate.code;
    const verifyRes = await req(baseUrl, `/api/certificate/${certCode}`);
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.data.valid, true);
    assert.equal(verifyRes.data.certificate.studentName, 'Ana Paula Ferreira Santos');
    assert.equal(verifyRes.data.settings.directorName, 'Ricardo De Angelis');
    assert.equal(verifyRes.data.settings.cityState, 'São Paulo SP');
    assert.equal(verifyRes.data.settings.website, 'www.avemariaeducacional.com.br');

    // 6. Admin login, dashboard, and content editing
    const adminAuth = await req(baseUrl, '/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'admin', password: process.env.ADMIN_PASSWORD || 'avemaria2026' })
    });
    assert.equal(adminAuth.status, 200);
    const adminToken = adminAuth.data.token;

    const dash = await req(baseUrl, '/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(dash.status, 200);
    assert.equal(dash.data.stats.totalRegistrants, 1);
    assert.equal(dash.data.stats.certifiedStudents, 1);
    assert.ok(
      dash.data.notifications.some((n) => n.channel === 'email' && n.category === 'certificado_emitido'),
      'Deve registrar disparo de e-mail do certificado para contato@samhs.com.br'
    );
    assert.ok(
      dash.data.notifications.some((n) => n.channel === 'whatsapp_placeholder' && n.category === 'certificado_aluno'),
      'Deve registrar envio do certificado no WhatsApp placeholder do aluno'
    );

    // Edit module title via Admin API
    const editedMods = structuredClone(dash.data.modules);
    editedMods[0].subtitle = 'Subtítulo atualizado pelo Painel Administrativo.';
    const saveModRes = await req(baseUrl, '/api/admin/modules', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ modules: editedMods })
    });
    assert.equal(saveModRes.status, 200);

    const verifyEdit = await req(baseUrl, '/api/bootstrap');
    assert.equal(verifyEdit.data.modules[0].subtitle, 'Subtítulo atualizado pelo Painel Administrativo.');

    console.log('E2E_ALL_PASSED', {
      modules: verifyEdit.data.modules.length,
      certCode,
      notificationsLogged: dash.data.notifications.length
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (hadDb && backupRaw !== null) {
      fs.writeFileSync(DB_PATH, backupRaw, 'utf8');
    } else if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
    }
  }
}

run().catch((err) => {
  console.error('E2E_FAILED:', err);
  process.exit(1);
});
