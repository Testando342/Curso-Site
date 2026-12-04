import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Facebook,
  GraduationCap,
  Instagram,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  Youtube,
  X
} from 'lucide-react';

const GALLERY_ITEMS = [
  {
    src: '/assets/infograficos/03-homeschool-completo.png',
    title: 'Ecossistema Homeschool Completo (Infantil ao Médio)'
  },
  {
    src: '/assets/infograficos/08-como-funciona.png',
    title: 'Rotina da Aula (~30 min) e Caderno em PDF'
  },
  {
    src: '/assets/infograficos/11-inovacao-ia.png',
    title: 'SAM-IAX: Professora Inteligência Artificial Personalizada'
  },
  {
    src: '/assets/infograficos/04-modalidade-mec.png',
    title: 'Modalidade Domiciliar, 200 Dias Letivos e LDBE'
  },
  {
    src: '/assets/infograficos/13-certificado-mec.png',
    title: 'Certificação MEC: ENCCEJA e ENEM (Portaria 382/2025)'
  },
  {
    src: '/assets/infograficos/22-socializacao.png',
    title: 'PASS: Socialização Semestral e Projeto Eu S.A.'
  },
  {
    src: '/assets/infograficos/15-autismo-down.png',
    title: 'PAT: Pais de Alunos Talentosos (TEA, TDAH, Down)'
  },
  {
    src: '/assets/infograficos/01-promocao-valor.png',
    title: 'Condições Financeiras e Zero Gasto com Apostilas'
  }
];

export default function LandingView({
  settings,
  modules = [],
  user,
  onOpenPreReg,
  onOpenLogin,
  onGoToCourse
}) {
  const safeModules = Array.isArray(modules) ? modules : [];
  const [lightbox, setLightbox] = useState(null);
  const pricing = settings?.pricing || {};
  const links = settings?.links || {};

  return (
    <div>
      {/* HERO / BOAS-VINDAS */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="pill">
              <Sparkles size={15} />
              Boas-vindas ao Instituto Ave Maria
            </div>
            <h1>
              Prepare sua família para praticar o{' '}
              <span style={{ color: '#facc15' }}>Homeschool com Segurança</span>, Legalidade e
              Certificação
            </h1>
            <p className="lead">
              Um curso preparatório dinâmico e ilustrado para você conhecer a verdadeira educação que
              seu filho tem direito — do Artigo 205 da Constituição à certificação oficial pelo
              ENEM/ENCCEJA e ao roteiro prático aula a aula com o Ecossistema Ave Maria.
            </p>

            <div className="hero-bullets">
              <div className="hero-bullet">
                <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Zero gastos extras com material apostilado ou livros caros</span>
              </div>
              <div className="hero-bullet">
                <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>SAM-EDUC + Método PAI + SAM-IAX (Professora IA 24h) + PASS</span>
              </div>
              <div className="hero-bullet">
                <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Curso dividido em {safeModules.length} módulos com avaliações e Certificado QR Code</span>
              </div>
              <div className="hero-bullet">
                <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Garantia incondicional de 30 dias e acesso até 20/12/2027</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {user ? (
                <button className="btn btn-primary" onClick={() => onGoToCourse()}>
                  <BookOpen size={18} />
                  Continuar Curso Completo ({user.progress?.completionPercent || 0}%)
                </button>
              ) : (
                <>
                  <button className="btn btn-primary" onClick={onOpenPreReg}>
                    <GraduationCap size={18} />
                    Fazer Pré-Inscrição e Acessar Curso Completo
                  </button>
                  <button className="btn btn-outline" onClick={onOpenLogin}>
                    Já sou inscrito — Entrar
                  </button>
                </>
              )}
              <button
                className="btn btn-outline"
                onClick={() => {
                  const el = document.getElementById('apresentacao-preco');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Ver Preços e Benefícios
              </button>
            </div>
          </div>

          <div className="hero-visual-card">
            <img
              className="main-poster"
              src="/assets/infograficos/03-homeschool-completo.png"
              alt="Ecossistema Ave Maria Homeschool Completo"
              onClick={() =>
                setLightbox({
                  src: '/assets/infograficos/03-homeschool-completo.png',
                  title: 'Ecossistema Homeschool Completo'
                })
              }
              style={{ cursor: 'zoom-in' }}
            />
            <div className="logos-strip">
              <img src="/assets/logos/ave-maria-azul.png" alt="Instituto Ave Maria" />
              <img src="/assets/logos/sam-educ-azul.png" alt="SAM-EDUC" />
              <img src="/assets/logos/metodo-pai-azul.png" alt="Método PAI" />
              <img src="/assets/logos/sam-iax-azul.png" alt="SAM-IAX" />
              <img src="/assets/logos/pass-azul.png" alt="PASS" />
            </div>
          </div>
        </div>
      </section>

      {/* CARACTERÍSTICAS E BENEFÍCIOS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Por que o Ecossistema Ave Maria transforma a educação em casa?</h2>
            <p>
              Você não precisa ser professor de todas as matérias. O sistema entrega o plano diário
              completo, tutoria inteligente e respaldo pedagógico para todas as idades (3 a 17 anos).
            </p>
          </div>

          <div className="cards-grid">
            <div className="card">
              <div className="benefit-icon">
                <BookOpen size={22} />
              </div>
              <h3>Sem Gastos Extras com Apostilas</h3>
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                Todo o conteúdo programático, videoaulas, roteiros de 30 minutos e suporte com IA já
                estão incluídos — economizando milhares de reais por ano em livros e apostilados.
              </p>
            </div>

            <div className="card">
              <div className="benefit-icon">
                <Sparkles size={22} />
              </div>
              <h3>SAM-IAX: Professora IA 100% Personalizada</h3>
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                Acompanhamento individualizado 24h por dia, respeitando o ritmo de cada filho — ideal
                também para atletas, viajantes, artistas e o programa PAT (TEA, TDAH, Dislexia e
                Down).
              </p>
            </div>

            <div className="card">
              <div className="benefit-icon">
                <Scale size={22} />
              </div>
              <h3>Portfólio 200 Dias</h3>
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                Equivalência aos 200 dias letivos, controle de frequência, avaliações a cada 40 dias,
                evidências em PDF do caderno e retorno garantido via Art. 24, II, “c” da LDBE.
              </p>
            </div>

            <div className="card">
              <div className="benefit-icon">
                <Users size={22} />
              </div>
              <h3>Socialização PASS e Projeto Eu S.A.</h3>
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                Grupos semestrais em 14 fases progressivas (gratuito para alunos), desenvolvendo
                convivência saudável, liderança e o Livro da sua VIDA em 13 capítulos.
              </p>
            </div>
          </div>

          {/* Galeria Ilustrada */}
          <div style={{ marginTop: 48 }}>
            <h3 style={{ textAlign: 'center', color: 'var(--navy)', marginBottom: 8 }}>
              Apresentação Ilustrada do Ecossistema e Conteúdo Programático
            </h3>
            <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 24 }}>
              Clique em qualquer infográfico oficial para ampliar e conhecer os detalhes antes da
              sua pré-inscrição.
            </p>
            <div className="gallery-grid">
              {GALLERY_ITEMS.map((item) => (
                <div key={item.src} className="gallery-card" onClick={() => setLightbox(item)}>
                  <img src={item.src} alt={item.title} loading="lazy" />
                  <div className="caption">{item.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PREÇOS E OPÇÕES DE PAGAMENTO */}
      <section id="apresentacao-preco" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>Investimento Transparente e Condições Especiais</h2>
            <p>
              {pricing.validityNote}
              <br />
              <strong>{pricing.noExtraMaterialsNote}</strong>
            </p>
          </div>

          <div className="pricing-grid">
            {(pricing.plans || []).map((plan, idx) => (
              <div key={plan.id} className={`price-card ${idx === 1 ? 'featured' : ''}`}>
                <div>
                  <span className="price-badge">{plan.badge}</span>
                  <h3 style={{ margin: '4px 0', color: 'var(--navy)' }}>{plan.name}</h3>
                  <div className="price-value">{plan.total}</div>
                  <div className="price-sub">{plan.installments}</div>
                  <ul className="price-list">
                    {plan.details.map((d) => (
                      <li key={d}>
                        <CheckCircle2 size={17} color="#16a34a" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button className="btn btn-navy" onClick={user ? () => onGoToCourse() : onOpenPreReg}>
                  {user ? 'Acessar Área do Aluno' : 'Fazer Pré-Inscrição Gratuita'}
                </button>
              </div>
            ))}
          </div>

          <div className="highlight-banner">
            <div>
              <h3 style={{ margin: '0 0 8px', color: '#facc15' }}>
                Desconto Progressivo para Irmãos + Garantia Total de 30 Dias
              </h3>
              <ul style={{ margin: 0, paddingLeft: 18, color: '#e2e8f0', fontSize: '0.94rem' }}>
                {(pricing.siblingDiscounts || []).map((item) => (
                  <li key={item} style={{ marginBottom: 4 }}>
                    {item}
                  </li>
                ))}
              </ul>
              <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                <ShieldCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                {pricing.guaranteeNote}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={user ? () => onGoToCourse() : onOpenPreReg}
              >
                <Award size={18} />
                Quero Minha Certificação Preparatória
              </button>
              <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: 8, textAlign: 'center' }}>
                Pré-inscrição rápida com verificação 2 etapas por WhatsApp
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISÃO GERAL DOS MÓDULOS DO CURSO */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Estrutura do Curso Preparatório com Certificação</h2>
            <p>
              Todos os {safeModules.length} módulos ficam visíveis para você estudar no seu ritmo. Ao
              final de cada módulo há uma avaliação de 3 questões (3 alternativas cada). Para
              conquistar seu Certificado Oficial com QR Code, conclua 100% das avaliações com
              aproveitamento superior a 90%.
            </p>
          </div>

          <div className="cards-grid">
            {safeModules.map((mod) => (
              <div key={mod.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--royal)',
                      background: 'var(--sky)',
                      padding: '4px 10px',
                      borderRadius: 999,
                      marginBottom: 8
                    }}
                  >
                    {mod.badge} • {mod.duration}
                  </span>
                  <h3 style={{ margin: '4px 0 8px', color: 'var(--navy)', fontSize: '1.06rem' }}>
                    {mod.title}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--muted)', margin: '0 0 12px' }}>
                    {mod.subtitle}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {mod.lessons?.length || 0} aulas • {mod.questions?.length || 3} questões
                  </span>
                  <button
                    className="btn btn-outline-dark btn-sm"
                    onClick={() => onGoToCourse(mod.id)}
                  >
                    Visualizar Módulo
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 32 }}>
            {!user && (
              <button className="btn btn-primary" onClick={onOpenPreReg}>
                Iniciar Pré-Inscrição para Liberar Avaliações e Certificado
              </button>
            )}
          </div>
        </div>
      </section>

      {/* REDES SOCIAIS E LINKS INSTITUCIONAIS */}
      <section
        className="section"
        style={{ background: 'linear-gradient(135deg, #091830, #123163)', color: '#fff', padding: '44px 0' }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <h2 style={{ margin: '0 0 8px' }}>Canais Oficiais e Atendimento Instituto Ave Maria</h2>
            <p style={{ margin: 0, color: '#cbd5e1' }}>
              Acompanhe nossas redes sociais, consulte a fundamentação legal ou agende uma reunião
              coletiva.
            </p>
          </div>

          <div className="social-links-bar">
            <a className="social-pill" href={links.youtube} target="_blank" rel="noreferrer">
              <Youtube size={18} color="#f87171" /> YouTube
            </a>
            <a className="social-pill" href={links.facebook} target="_blank" rel="noreferrer">
              <Facebook size={18} color="#60a5fa" /> Facebook
            </a>
            <a className="social-pill" href={links.instagram} target="_blank" rel="noreferrer">
              <Instagram size={18} color="#f472b6" /> Instagram
            </a>
            <a className="social-pill" href={links.calendly} target="_blank" rel="noreferrer">
              <Calendar size={18} color="#fbbf24" /> Agendamento de Reunião
            </a>
            <a className="social-pill" href={links.legalidade} target="_blank" rel="noreferrer">
              <Scale size={18} color="#93c5fd" /> Legalidade do Homeschool
            </a>
            <a className="social-pill" href={links.whatsapp} target="_blank" rel="noreferrer">
              <MessageCircle size={18} color="#4ade80" /> WhatsApp (16 99234-4682)
            </a>
          </div>
        </div>
      </section>

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div
            className="modal-card"
            style={{ width: 'min(860px, 96vw)', padding: 16 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ color: 'var(--navy)' }}>{lightbox.title}</strong>
              <button className="btn btn-outline-dark btn-sm" onClick={() => setLightbox(null)}>
                <X size={16} /> Fechar
              </button>
            </div>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              style={{ width: '100%', maxHeight: '76vh', objectFit: 'contain', borderRadius: 10 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
