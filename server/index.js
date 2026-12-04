import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';
import { readDb, mutateDb, mutateDbAsync } from './db.js';
import { recordWhatsappDispatch, recordAndSendEmail } from './notifications.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PORT = Number(process.env.PORT || 3000);
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'iam-ecossistema-ave-maria-secret-2026';

export function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${body}`).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function sanitizeModulesForPublic(modules) {
  return modules
    .slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((m) => ({
      ...m,
      questions: (m.questions || []).map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: q.options
      }))
    }));
}

function generateFriendlyLogin(fullName, existingUsers) {
  const normalized = String(fullName || 'aluno')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const base =
    normalized.length >= 2
      ? `${normalized[0]}.${normalized[normalized.length - 1]}`.slice(0, 18)
      : (normalized[0] || 'familia').slice(0, 14);
  let candidate = base;
  let suffix = 10 + Math.floor(Math.random() * 89);
  const taken = new Set(existingUsers.map((u) => (u.login || '').toLowerCase()));
  while (taken.has(candidate.toLowerCase())) {
    candidate = `${base}${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pass = '';
  for (let i = 0; i < 8; i += 1) {
    pass += chars[crypto.randomInt(0, chars.length)];
  }
  return pass;
}

function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 4) return phone;
  return `***-****-${digits.slice(-4)}`;
}

function computeProgress(user, modules) {
  const progressMap = user.moduleProgress || {};
  let totalQuestions = 0;
  let answeredCount = 0;
  let correctCount = 0;

  const perModule = modules.map((mod) => {
    const qs = mod.questions || [];
    const sub = progressMap[mod.id] || null;
    totalQuestions += qs.length;

    let modAnswered = 0;
    let modCorrect = 0;
    if (sub && Array.isArray(sub.answers)) {
      qs.forEach((q, idx) => {
        if (typeof sub.answers[idx] === 'number' && sub.answers[idx] >= 0 && sub.answers[idx] < q.options.length) {
          modAnswered += 1;
          if (sub.answers[idx] === q.correctIndex) {
            modCorrect += 1;
          }
        }
      });
    }

    answeredCount += modAnswered;
    correctCount += modCorrect;

    return {
      moduleId: mod.id,
      title: mod.title,
      answered: modAnswered,
      total: qs.length,
      correct: modCorrect,
      accuracyPercent: qs.length > 0 ? Number(((modCorrect / qs.length) * 100).toFixed(1)) : 0,
      completed: modAnswered === qs.length,
      passed: modAnswered === qs.length && modCorrect === qs.length,
      lastSubmission: sub
    };
  });

  const completionPercent = totalQuestions > 0 ? Number(((answeredCount / totalQuestions) * 100).toFixed(1)) : 0;
  const accuracyPercent = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 100).toFixed(1)) : 0;
  const isCompletedWithMastery = totalQuestions > 0 && answeredCount === totalQuestions && accuracyPercent >= 90;

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    completionPercent,
    accuracyPercent,
    isCompletedWithMastery,
    perModule
  };
}

function sanitizeUser(user, modules, notifications) {
  const progress = computeProgress(user, modules);
  const myMessages = (notifications || []).filter(
    (n) => n.metadata?.userId === user.id || n.toPhone === user.whatsapp
  );
  return {
    id: user.id,
    fullName: user.fullName,
    age: user.age,
    city: user.city,
    state: user.state,
    country: user.country,
    childrenCount: user.childrenCount,
    whatsapp: user.whatsapp,
    verified: Boolean(user.verified),
    login: user.login || null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    progress,
    certificate: user.certificate || null,
    whatsappInbox: myMessages.filter((m) => m.channel === 'whatsapp_placeholder').slice(0, 15)
  };
}

function getBaseUrl(req) {
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${host}`;
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Serve static assets & uploaded PDF
  app.use('/assets', express.static(path.join(PUBLIC_DIR, 'assets')));
  app.get('/ENCCEJA%20-%20Filosofia.pdf', (_req, res) => {
    const pdfPath = path.join(ROOT_DIR, 'ENCCEJA - Filosofia.pdf');
    if (fs.existsSync(pdfPath)) {
      res.sendFile(pdfPath);
    } else {
      res.status(404).json({ error: 'Arquivo PDF não encontrado.' });
    }
  });
  app.get('/ENCCEJA - Filosofia.pdf', (_req, res) => {
    const pdfPath = path.join(ROOT_DIR, 'ENCCEJA - Filosofia.pdf');
    if (fs.existsSync(pdfPath)) {
      res.sendFile(pdfPath);
    } else {
      res.status(404).json({ error: 'Arquivo PDF não encontrado.' });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'Instituto Ave Maria Homeschool API' });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const db = readDb();
    res.json({
      settings: db.settings,
      modules: sanitizeModulesForPublic(db.modules),
      pdfUrl: '/ENCCEJA - Filosofia.pdf'
    });
  });

  // Step 1 of Pre-registration: receive data + send 2FA WhatsApp placeholder OTP
  app.post('/api/preregister', (req, res) => {
    const { fullName, age, city, state, country, childrenCount, whatsapp } = req.body || {};

    if (!fullName || String(fullName).trim().length < 3) {
      return res.status(400).json({ error: 'Informe seu nome completo.' });
    }
    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 16 || parsedAge > 110) {
      return res.status(400).json({ error: 'Informe uma idade válida (entre 16 e 110 anos).' });
    }
    if (!city || !state || !country) {
      return res.status(400).json({ error: 'Informe cidade, estado e país.' });
    }
    const parsedChildren = Number(childrenCount);
    if (!Number.isFinite(parsedChildren) || parsedChildren < 0 || parsedChildren > 30) {
      return res.status(400).json({ error: 'Informe a quantidade de filhos corretamente.' });
    }
    const phoneDigits = String(whatsapp || '').replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      return res.status(400).json({ error: 'Informe um número de WhatsApp válido com DDD (mínimo 10 dígitos).' });
    }

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpExpiresAt = Date.now() + 15 * 60 * 1000;

    const result = mutateDb((db) => {
      let user = db.users.find(
        (u) => !u.verified && String(u.whatsapp || '').replace(/\D/g, '') === phoneDigits
      );

      if (!user) {
        user = {
          id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          verified: false,
          moduleProgress: {},
          certificate: null
        };
        db.users.unshift(user);
      }

      user.fullName = String(fullName).trim();
      user.age = parsedAge;
      user.city = String(city).trim();
      user.state = String(state).trim();
      user.country = String(country).trim();
      user.childrenCount = parsedChildren;
      user.whatsapp = String(whatsapp).trim();
      user.otpCode = otpCode;
      user.otpExpiresAt = otpExpiresAt;
      user.updatedAt = new Date().toISOString();

      const waEntry = recordWhatsappDispatch(db, {
        toPhone: user.whatsapp,
        recipientLabel: user.fullName,
        category: '2fa_codigo',
        message: `[Instituto Ave Maria - Verificação 2 Etapas]\nOlá, ${user.fullName}! Seu código de verificação do WhatsApp para concluir a pré-inscrição no Curso Homeschool Ave Maria é: *${otpCode}*.\nVálido por 15 minutos.`,
        metadata: { userId: user.id, otpCode }
      });

      return { userId: user.id, waEntry };
    });

    return res.json({
      pendingId: result.userId,
      maskedWhatsapp: maskPhone(whatsapp),
      whatsappPreview: result.waEntry,
      message: 'Código de verificação enviado para o WhatsApp informado (simulação placeholder ativa).'
    });
  });

  app.post('/api/resend-2fa', (req, res) => {
    const { pendingId } = req.body || {};
    if (!pendingId) return res.status(400).json({ error: 'Identificador da pré-inscrição ausente.' });

    const otpCode = String(crypto.randomInt(100000, 999999));
    const otpExpiresAt = Date.now() + 15 * 60 * 1000;

    const result = mutateDb((db) => {
      const user = db.users.find((u) => u.id === pendingId);
      if (!user) return null;
      user.otpCode = otpCode;
      user.otpExpiresAt = otpExpiresAt;
      user.updatedAt = new Date().toISOString();

      const waEntry = recordWhatsappDispatch(db, {
        toPhone: user.whatsapp,
        recipientLabel: user.fullName,
        category: '2fa_reenvio',
        message: `[Instituto Ave Maria - Novo Código 2FA]\nOlá, ${user.fullName}! Seu novo código de verificação é: *${otpCode}*.`,
        metadata: { userId: user.id, otpCode }
      });

      return { waEntry };
    });

    if (!result) return res.status(404).json({ error: 'Pré-inscrição não encontrada.' });
    return res.json({
      whatsappPreview: result.waEntry,
      message: 'Novo código enviado para o WhatsApp.'
    });
  });

  // Step 2 of Pre-registration: Verify 2FA code -> issue login & password -> notify student, 16 99234-4682 & contato@samhs.com.br
  app.post('/api/verify-2fa', async (req, res) => {
    const { pendingId, code } = req.body || {};
    if (!pendingId || !code) {
      return res.status(400).json({ error: 'Informe o código de verificação recebido no WhatsApp.' });
    }

    const dbSnapshot = readDb();
    const candidateUser = dbSnapshot.users.find((u) => u.id === pendingId);
    if (!candidateUser) {
      return res.status(404).json({ error: 'Pré-inscrição não encontrada.' });
    }
    if (String(candidateUser.otpCode) !== String(code).trim()) {
      return res.status(400).json({ error: 'Código incorreto. Verifique o WhatsApp simulado e tente novamente.' });
    }
    if (candidateUser.otpExpiresAt && Date.now() > candidateUser.otpExpiresAt) {
      return res.status(400).json({ error: 'Código expirado. Solicite um novo código.' });
    }

    const tempPassword = generateTempPassword();
    const passwordHash = bcrypt.hashSync(tempPassword, 10);

    let finalState = null;
    mutateDb((db) => {
      const user = db.users.find((u) => u.id === pendingId);
      if (!user) return;
      if (!user.login) {
        user.login = generateFriendlyLogin(user.fullName, db.users);
      }
      user.passwordHash = passwordHash;
      user.verified = true;
      user.otpCode = null;
      user.otpExpiresAt = null;
      user.updatedAt = new Date().toISOString();

      const studentWa = recordWhatsappDispatch(db, {
        toPhone: user.whatsapp,
        recipientLabel: user.fullName,
        category: 'credenciais_aluno',
        message: `[Instituto Ave Maria - Acesso Liberado]\nOlá, ${user.fullName}! Sua pré-inscrição foi confirmada.\n\nSeu login: *${user.login}*\nSua senha: *${tempPassword}*\n\nVocê pode acessar o curso completo agora mesmo e alterar seu login, senha e dados cadastrais na aba "Meus Dados".`,
        metadata: { userId: user.id, login: user.login, tempPassword }
      });

      const adminWa = recordWhatsappDispatch(db, {
        toPhone: db.settings.notifyWhatsappDisplay || '16 99234-4682',
        recipientLabel: 'Instituto Ave Maria (Atendimento)',
        category: 'lead_pre_inscricao',
        message: `[Nova Pré-Inscrição Confirmada]\nNome: ${user.fullName}\nIdade: ${user.age} anos\nLocal: ${user.city} - ${user.state} (${user.country})\nFilhos: ${user.childrenCount}\nWhatsApp: ${user.whatsapp}\nLogin gerado: ${user.login}`,
        metadata: { userId: user.id }
      });

      finalState = {
        userId: user.id,
        userCopy: { ...user },
        settings: db.settings,
        studentWa,
        adminWa
      };
    });

    // Record email dispatch safely after async send/log resolves
    const emailEntry = await mutateDbAsync(async (db) => {
      const entry = await recordAndSendEmail(db, {
        to: db.settings.notifyEmail || 'contato@samhs.com.br',
        subject: `Nova Pré-Inscrição Homeschool — ${finalState.userCopy.fullName}`,
        category: 'lead_pre_inscricao',
        text: [
          'Nova pré-inscrição verificada via 2FA no site Instituto Ave Maria:',
          `Nome completo: ${finalState.userCopy.fullName}`,
          `Idade: ${finalState.userCopy.age}`,
          `Cidade/Estado/País: ${finalState.userCopy.city} / ${finalState.userCopy.state} / ${finalState.userCopy.country}`,
          `Quantidade de filhos: ${finalState.userCopy.childrenCount}`,
          `WhatsApp verificado: ${finalState.userCopy.whatsapp}`,
          `Login atribuído: ${finalState.userCopy.login}`,
          `Data: ${new Date().toLocaleString('pt-BR')}`
        ].join('\n'),
        metadata: { userId: finalState.userId }
      });
      return entry;
    });

    const refreshed = readDb();
    const freshUser = refreshed.users.find((u) => u.id === finalState.userId);
    const token = createToken({ role: 'student', userId: freshUser.id });

    return res.json({
      token,
      user: sanitizeUser(freshUser, refreshed.modules, refreshed.notifications),
      generatedCredentials: {
        login: freshUser.login,
        password: tempPassword
      },
      dispatches: {
        studentWhatsapp: finalState.studentWa,
        instituteWhatsapp: finalState.adminWa,
        instituteEmail: emailEntry
      }
    });
  });

  app.post('/api/login', (req, res) => {
    const { login, password } = req.body || {};
    if (!login || !password) {
      return res.status(400).json({ error: 'Informe seu login (ou WhatsApp) e senha.' });
    }
    const db = readDb();
    const cleanInput = String(login).trim().toLowerCase();
    const digitsInput = String(login).replace(/\D/g, '');

    const user = db.users.find(
      (u) =>
        u.verified &&
        ((u.login && u.login.toLowerCase() === cleanInput) ||
          (digitsInput.length >= 10 && String(u.whatsapp || '').replace(/\D/g, '') === digitsInput))
    );

    if (!user || !user.passwordHash || !bcrypt.compareSync(String(password), user.passwordHash)) {
      return res.status(401).json({ error: 'Login ou senha inválidos.' });
    }

    const token = createToken({ role: 'student', userId: user.id });
    return res.json({
      token,
      user: sanitizeUser(user, db.modules, db.notifications)
    });
  });

  function requireStudent(req, res, next) {
    const payload = verifyToken(getBearerToken(req));
    if (!payload || payload.role !== 'student') {
      return res.status(401).json({ error: 'Sessão expirada ou não autenticada. Faça login ou pré-inscrição.' });
    }
    req.auth = payload;
    return next();
  }

  app.get('/api/me', requireStudent, async (req, res) => {
    const db = readDb();
    const user = db.users.find((u) => u.id === req.auth.userId);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });

    const sanitized = sanitizeUser(user, db.modules, db.notifications);
    let qrDataUrl = null;
    if (sanitized.certificate?.code) {
      const verifyUrl = `${getBaseUrl(req)}/?verify=${encodeURIComponent(sanitized.certificate.code)}`;
      qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });
    }
    return res.json({ user: sanitized, qrDataUrl });
  });

  app.put('/api/me', requireStudent, (req, res) => {
    const { fullName, age, city, state, country, childrenCount, whatsapp, login, newPassword } = req.body || {};

    try {
      const updatedUser = mutateDb((db) => {
        const user = db.users.find((u) => u.id === req.auth.userId);
        if (!user) {
          throw new Error('NOT_FOUND');
        }

        if (login && String(login).trim() !== user.login) {
          const cleanLogin = String(login).trim();
          if (cleanLogin.length < 3) {
            throw new Error('LOGIN_SHORT');
          }
          const duplicate = db.users.find(
            (u) => u.id !== user.id && u.login && u.login.toLowerCase() === cleanLogin.toLowerCase()
          );
          if (duplicate) {
            throw new Error('LOGIN_TAKEN');
          }
          user.login = cleanLogin;
        }

        if (newPassword && String(newPassword).trim().length > 0) {
          if (String(newPassword).trim().length < 4) {
            throw new Error('PASSWORD_SHORT');
          }
          user.passwordHash = bcrypt.hashSync(String(newPassword).trim(), 10);
        }

        if (fullName && String(fullName).trim().length >= 3) {
          user.fullName = String(fullName).trim();
          if (user.certificate) {
            user.certificate.studentName = user.fullName;
          }
        }
        if (age !== undefined && Number.isFinite(Number(age))) user.age = Number(age);
        if (city) user.city = String(city).trim();
        if (state) user.state = String(state).trim();
        if (country) user.country = String(country).trim();
        if (childrenCount !== undefined && Number.isFinite(Number(childrenCount))) {
          user.childrenCount = Number(childrenCount);
        }
        if (whatsapp && String(whatsapp).replace(/\D/g, '').length >= 10) {
          user.whatsapp = String(whatsapp).trim();
        }
        user.updatedAt = new Date().toISOString();

        return sanitizeUser(user, db.modules, db.notifications);
      });

      return res.json({ user: updatedUser, message: 'Dados e credenciais atualizados com sucesso.' });
    } catch (err) {
      if (err.message === 'LOGIN_TAKEN') {
        return res.status(409).json({ error: 'Este login já está sendo utilizado por outro aluno.' });
      }
      if (err.message === 'LOGIN_SHORT') {
        return res.status(400).json({ error: 'O login deve ter pelo menos 3 caracteres.' });
      }
      if (err.message === 'PASSWORD_SHORT') {
        return res.status(400).json({ error: 'A nova senha deve ter pelo menos 4 caracteres.' });
      }
      return res.status(400).json({ error: 'Não foi possível atualizar os dados.' });
    }
  });

  // Grade a module's 3-question evaluation
  app.post('/api/quiz/:moduleId', requireStudent, async (req, res) => {
    const { moduleId } = req.params;
    const { answers } = req.body || {};

    const dbInitial = readDb();
    const mod = dbInitial.modules.find((m) => m.id === moduleId);
    if (!mod) return res.status(404).json({ error: 'Módulo não encontrado.' });

    const questions = mod.questions || [];
    if (!Array.isArray(answers) || answers.length !== questions.length) {
      return res.status(400).json({ error: `Responda todas as ${questions.length} questões deste módulo.` });
    }

    for (let i = 0; i < questions.length; i += 1) {
      const a = answers[i];
      if (typeof a !== 'number' || a < 0 || a >= questions[i].options.length) {
        return res.status(400).json({ error: `Selecione uma alternativa válida para a questão ${i + 1}.` });
      }
    }

    const questionFeedback = questions.map((q, idx) => {
      const chosenIndex = answers[idx];
      const isCorrect = chosenIndex === q.correctIndex;
      const explanation =
        (Array.isArray(q.optionExplanations) && q.optionExplanations[chosenIndex]) ||
        (isCorrect ? 'Resposta correta!' : 'Alternativa incorreta. Revise os pontos principais do módulo.');
      return {
        questionId: q.id,
        prompt: q.prompt,
        chosenIndex,
        chosenText: q.options[chosenIndex],
        isCorrect,
        explanation
      };
    });

    const moduleCorrect = questionFeedback.filter((r) => r.isCorrect).length;
    const moduleTotal = questions.length;
    const baseUrl = getBaseUrl(req);

    let outcome = null;
    mutateDb((db) => {
      const user = db.users.find((u) => u.id === req.auth.userId);
      if (!user) return;
      if (!user.moduleProgress) user.moduleProgress = {};

      user.moduleProgress[moduleId] = {
        answers,
        score: moduleCorrect,
        total: moduleTotal,
        results: questionFeedback,
        updatedAt: new Date().toISOString()
      };

      const progress = computeProgress(user, db.modules);
      let newlyCertified = false;

      if (progress.isCompletedWithMastery) {
        const hadCert = Boolean(user.certificate);
        if (!user.certificate) {
          const code = `IAM-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          const verifyUrl = `${baseUrl}/?verify=${encodeURIComponent(code)}`;
          user.certificate = {
            code,
            studentName: user.fullName,
            issuedAt: new Date().toISOString(),
            scorePercent: progress.accuracyPercent,
            correctCount: progress.correctCount,
            totalQuestions: progress.totalQuestions,
            verifyUrl
          };
          newlyCertified = true;
        } else {
          user.certificate.scorePercent = progress.accuracyPercent;
          user.certificate.correctCount = progress.correctCount;
          user.certificate.totalQuestions = progress.totalQuestions;
          user.certificate.studentName = user.fullName;
        }

        if (newlyCertified && !hadCert) {
          recordWhatsappDispatch(db, {
            toPhone: user.whatsapp,
            recipientLabel: user.fullName,
            category: 'certificado_aluno',
            message: `[Instituto Ave Maria - PARABÉNS! Certificado Emitido]\n${user.fullName}, você concluiu 100% do curso com ${progress.accuracyPercent}% de aproveitamento!\n\nCódigo do Certificado: *${user.certificate.code}*\nVerifique a autenticidade e faça o download no portal:\n${user.certificate.verifyUrl}`,
            metadata: { userId: user.id, certificateCode: user.certificate.code }
          });
        }
      }

      outcome = {
        newlyCertified,
        certificate: user.certificate,
        progress,
        userId: user.id,
        userSnapshot: { ...user }
      };
    });

    if (outcome?.newlyCertified && outcome?.certificate) {
      await mutateDbAsync(async (db) => {
        await recordAndSendEmail(db, {
          to: db.settings.notifyEmail || 'contato@samhs.com.br',
          subject: `Certificado de Conclusão Emitido — ${outcome.userSnapshot.fullName} (${outcome.certificate.code})`,
          category: 'certificado_emitido',
          text: [
            'Um aluno concluiu 100% das avaliações com aproveitamento acima de 90% e recebeu o certificado oficial:',
            `Aluno: ${outcome.userSnapshot.fullName}`,
            `WhatsApp: ${outcome.userSnapshot.whatsapp}`,
            `Cidade/Estado/País: ${outcome.userSnapshot.city} / ${outcome.userSnapshot.state} / ${outcome.userSnapshot.country}`,
            `Aproveitamento: ${outcome.certificate.scorePercent}% (${outcome.certificate.correctCount}/${outcome.certificate.totalQuestions})`,
            `Código de verificação: ${outcome.certificate.code}`,
            `Link de verificação QR Code: ${outcome.certificate.verifyUrl}`
          ].join('\n'),
          metadata: { userId: outcome.userId, certificateCode: outcome.certificate.code }
        });
      });
    }

    const finalDb = readDb();
    const freshUser = finalDb.users.find((u) => u.id === req.auth.userId);
    let qrDataUrl = null;
    if (freshUser.certificate?.code) {
      const verifyUrl = `${baseUrl}/?verify=${encodeURIComponent(freshUser.certificate.code)}`;
      qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });
    }

    return res.json({
      moduleId,
      moduleScore: moduleCorrect,
      moduleTotal,
      results: questionFeedback,
      newlyCertified: Boolean(outcome?.newlyCertified),
      user: sanitizeUser(freshUser, finalDb.modules, finalDb.notifications),
      qrDataUrl
    });
  });

  // Public Certificate Verification Endpoint (QR Code target)
  app.get('/api/certificate/:code', async (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const db = readDb();
    const holder = db.users.find(
      (u) => u.certificate && String(u.certificate.code).toUpperCase() === code
    );
    if (!holder) {
      return res.status(404).json({ valid: false, error: 'Certificado não encontrado na base oficial.' });
    }

    const verifyUrl = `${getBaseUrl(req)}/?verify=${encodeURIComponent(holder.certificate.code)}`;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 220, margin: 1 });

    return res.json({
      valid: true,
      certificate: {
        ...holder.certificate,
        verifyUrl,
        city: holder.city,
        state: holder.state,
        country: holder.country
      },
      settings: db.settings,
      qrDataUrl
    });
  });

  // Admin Authentication & Panel
  app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body || {};
    const db = readDb();
    const validUser =
      username &&
      (username.toLowerCase() === db.admin.username.toLowerCase() ||
        username.toLowerCase() === db.admin.email.toLowerCase());
    if (!validUser || !password || !bcrypt.compareSync(String(password), db.admin.passwordHash)) {
      return res.status(401).json({ error: 'Credenciais administrativas inválidas.' });
    }
    const token = createToken({ role: 'admin', username: db.admin.username });
    return res.json({ token, admin: { username: db.admin.username, email: db.admin.email } });
  });

  function requireAdmin(req, res, next) {
    const payload = verifyToken(getBearerToken(req));
    if (!payload || payload.role !== 'admin') {
      return res.status(401).json({ error: 'Acesso restrito ao administrador.' });
    }
    req.auth = payload;
    return next();
  }

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = readDb();
    const registrants = db.users.map((u) => sanitizeUser(u, db.modules, db.notifications));
    const verifiedCount = registrants.filter((u) => u.verified).length;
    const certifiedCount = registrants.filter((u) => Boolean(u.certificate)).length;
    return res.json({
      stats: {
        totalRegistrants: registrants.length,
        verifiedRegistrants: verifiedCount,
        certifiedStudents: certifiedCount,
        totalModules: db.modules.length,
        totalQuestions: db.modules.reduce((acc, m) => acc + (m.questions?.length || 0), 0),
        totalDispatches: db.notifications.length
      },
      registrants,
      notifications: db.notifications,
      modules: db.modules,
      settings: db.settings
    });
  });

  app.put('/api/admin/modules', requireAdmin, (req, res) => {
    const { modules } = req.body || {};
    if (!Array.isArray(modules) || modules.length === 0) {
      return res.status(400).json({ error: 'Informe uma lista válida de módulos.' });
    }

    for (const mod of modules) {
      if (!mod.id || !mod.title) {
        return res.status(400).json({ error: 'Todo módulo precisa ter id e título.' });
      }
      if (!Array.isArray(mod.questions) || mod.questions.length === 0) {
        return res.status(400).json({ error: `O módulo "${mod.title}" precisa ter questões.` });
      }
      for (const q of mod.questions) {
        if (!q.prompt || !Array.isArray(q.options) || q.options.length !== 3) {
          return res.status(400).json({
            error: `Cada questão do módulo "${mod.title}" deve possuir enunciado e exatamente 3 alternativas.`
          });
        }
        if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 2) {
          return res.status(400).json({ error: `Questão "${q.prompt}" precisa de resposta correta válida (0, 1 ou 2).` });
        }
      }
    }

    const updated = mutateDb((db) => {
      db.modules = modules.map((m, index) => ({
        ...m,
        order: Number(m.order || index + 1)
      }));
      return db.modules;
    });

    return res.json({ modules: updated, message: 'Conteúdo e avaliações do curso atualizados com sucesso.' });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const { settings } = req.body || {};
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: 'Configurações inválidas.' });
    }
    const updated = mutateDb((db) => {
      db.settings = { ...db.settings, ...settings };
      return db.settings;
    });
    return res.json({ settings: updated, message: 'Configurações institucionais salvas.' });
  });

  // Serve built React app in production
  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/assets/')) return next();
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  return app;
}

// Start server only when executed directly
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Instituto Ave Maria — Servidor ativo em http://localhost:${PORT}`);
  });
}
