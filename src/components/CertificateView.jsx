import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { Award, CheckCircle2, Download, Mail, MessageCircle, Printer, QrCode } from 'lucide-react';

function formatPortugueseDate(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  const dia = date.getDate();
  const mes = date.toLocaleDateString('pt-BR', { month: 'long' });
  const ano = date.getFullYear();
  return `${dia} de ${mes} de ${ano}`;
}

export default function CertificateView({ certificate, settings, qrDataUrl, isPublicVerification = false, onBack }) {
  const certRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  if (!certificate) return null;

  async function handleDownloadPng() {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `Certificado-${certificate.code}.png`;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="container" style={{ padding: '28px 0 60px' }}>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
        <div>
          {isPublicVerification ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--emerald-bg)', color: '#065f46', padding: '8px 14px', borderRadius: 10, border: '1px solid #a7f3d0', fontWeight: 700 }}>
              <CheckCircle2 size={18} />
              Certificado Autêntico Verificado na Base Oficial — Código {certificate.code}
            </div>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--emerald-bg)', color: '#065f46', padding: '8px 14px', borderRadius: 10, border: '1px solid #a7f3d0', fontWeight: 700 }}>
              <Award size={18} />
              PARABÉNS! Conclusão aprovada com {certificate.scorePercent}% ({certificate.correctCount}/{certificate.totalQuestions} acertos)
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={handleDownloadPng} disabled={downloading}>
            <Download size={17} />
            {downloading ? 'Gerando imagem...' : 'Baixar Certificado (PNG)'}
          </button>
          <button className="btn btn-navy" onClick={() => window.print()}>
            <Printer size={17} />
            Imprimir / Salvar PDF
          </button>
          {onBack && (
            <button className="btn btn-outline-dark" onClick={onBack}>
              Voltar ao Curso
            </button>
          )}
        </div>
      </div>

      {!isPublicVerification && (
        <div
          className="no-print card"
          style={{
            marginBottom: 20,
            background: '#f0fdf4',
            borderColor: '#bbf7d0',
            display: 'flex',
            gap: 18,
            flexWrap: 'wrap',
            alignItems: 'center'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#166534', fontWeight: 600 }}>
            <MessageCircle size={17} /> Enviado para o WhatsApp do interessado (simulação placeholder)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#166534', fontWeight: 600 }}>
            <Mail size={17} /> Cópia enviada para {settings?.notifyEmail || 'contato@samhs.com.br'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#166534', fontWeight: 600 }}>
            <QrCode size={17} /> Código de originalidade: <strong>{certificate.code}</strong>
          </span>
        </div>
      )}

      {/* CERTIFICADO OFICIAL */}
      <div className="certificate-print-area">
        <div className="certificate-paper" ref={certRef}>
          <div className="cert-logos-row">
            <img src="/assets/logos/ave-maria-azul.png" alt="Instituto Ave Maria" />
            <img src="/assets/logos/sam-educ-azul.png" alt="SAM-EDUC" />
            <img src="/assets/logos/metodo-pai-azul.png" alt="Método PAI" />
            <img src="/assets/logos/sam-iax-azul.png" alt="SAM-IAX" />
          </div>

          <h1 className="cert-title">{settings?.instituteName || 'Instituto Ave Maria'}</h1>
          <div className="cert-subtitle">Certificado de Conclusão • Preparação Homeschool</div>

          <div style={{ textAlign: 'center', marginBottom: 8, fontSize: '0.92rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Conferido a
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="cert-student-name">{certificate.studentName}</div>
          </div>

          <p className="cert-body-text">
            {settings?.certificateBodyText ||
              'PARABÉNS. Certificamos que você conhece qual é a verdadeira educação que o seu filho tem direito e está pronto para utilizar o Ecossistema Ave Maria para que ele receba esta formação perfeita que precisa, merece e que sua família tem condições pedagógicas e financeiras para realizar.'}
          </p>

          <div className="cert-footer-grid">
            <div style={{ fontSize: '0.88rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--navy)' }}>
                {settings?.cityState || 'São Paulo SP'}, {formatPortugueseDate(certificate.issuedAt)}
              </div>
              <div style={{ color: 'var(--royal)', fontWeight: 600, marginTop: 4 }}>
                {settings?.website || 'www.avemariaeducacional.com.br'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
                Aproveitamento: {certificate.scorePercent}% ({certificate.correctCount}/{certificate.totalQuestions} acertos)
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div className="signature-script">Ricardo De Angelis</div>
              <div style={{ borderTop: '1px solid #64748b', paddingTop: 6, display: 'inline-block', minWidth: 220 }}>
                <strong style={{ display: 'block', fontSize: '0.94rem', color: 'var(--navy)' }}>
                  {settings?.directorName || 'Ricardo De Angelis'}
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {settings?.directorRole || 'Diretor do Instituto'}
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'center', justifySelf: 'center' }}>
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt={`QR Code de verificação ${certificate.code}`}
                  style={{ width: 108, height: 108, margin: '0 auto 6px', border: '1px solid #cbd5e1', borderRadius: 6, padding: 4, background: '#fff' }}
                />
              )}
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--navy)' }}>
                Verificação de Originalidade
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{certificate.code}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
