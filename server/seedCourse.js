export const DEFAULT_SETTINGS = {
  instituteName: 'Instituto Ave Maria',
  website: 'www.avemariaeducacional.com.br',
  directorName: 'Ricardo De Angelis',
  directorRole: 'Diretor do Instituto',
  cityState: 'São Paulo SP',
  notifyEmail: 'contato@samhs.com.br',
  notifyWhatsappDisplay: '16 99234-4682',
  notifyWhatsappUrl: 'https://wa.me/5516992344682',
  links: {
    youtube: 'https://www.youtube.com/@avemariaeducacional6107',
    facebook: 'https://www.facebook.com/institutoavemaria',
    instagram: 'https://www.instagram.com/instituto.avemaria/',
    calendly: 'https://calendly.com/avemariaeducacional/reuniao-coletiva-homeschool-ave-maria',
    legalidade: 'https://www.avemariaschool.com.br/legalidadedaeduca%C3%A7%C3%A3odomiciliarnobrasil',
    whatsapp: 'https://wa.me/5516992344682',
    livroGratis: 'https://www.avemariaschool.com.br/baixe-o-livro-gratis',
    pdfCurso: 'https://www.avemariaschool.com.br/como-funciona-o-homeschool-no-brasil'
  },
  pricing: {
    validityNote: 'Acesso imediato até 20/12/2027 sem reajuste para todas as séries (Infantil, Fundamental e Médio — 3 a 17 anos).',
    noExtraMaterialsNote: 'ZERO gastos extras com material apostilado, livros obrigatórios ou taxas escondidas. Tudo incluso na plataforma.',
    guaranteeNote: 'Garantia incondicional de 30 dias com devolução integral do valor pago e cancelamento livre a qualquer momento sem multa.',
    plans: [
      {
        id: 'avista',
        name: 'À Vista com 20% de Desconto',
        badge: 'Melhor Economia',
        total: 'R$ 2.995,20',
        installments: 'Pagamento único à vista',
        details: [
          'Economia de 20% sobre o valor parcelado no cartão',
          'Acesso imediato para Infantil, Fundamental ou Médio',
          'Preparatório grátis para ENEM, ENCCEJA e Vestibulares (Médio)',
          'Sem nenhum gasto extra com apostilas impressas'
        ]
      },
      {
        id: 'cartao',
        name: 'Parcelado no Cartão de Crédito',
        badge: 'Mais Escolhido',
        total: 'R$ 3.744,00',
        installments: '1 + 11 de R$ 312,00',
        details: [
          'Valor promocional com 20% de desconto sobre a tabela normal',
          'Mesmo valor fixo para qualquer série escolar',
          'Inclui SAM-EDUC + Método PAI + SAM-IAX + PASS (Eu S.A.)',
          'Acesso garantido até 20/12/2027'
        ]
      },
      {
        id: 'pix_boleto',
        name: 'Parcelado PIX / Boleto',
        badge: 'Sem Cartão',
        total: 'R$ 4.680,00',
        installments: '1 + 11 de R$ 390,00',
        details: [
          '1ª mensalidade à vista e a 2ª a partir de 20/01/2027',
          'Ideal para famílias que preferem não comprometer limite do cartão',
          'Em caso de atraso, o sistema apenas pausa até a regularização',
          'Todos os recursos do Ecossistema Ave Maria inclusos'
        ]
      }
    ],
    siblingDiscounts: [
      '2º filho: 30% de desconto adicional sobre o valor da opção escolhida',
      '3º filho: 60% de desconto adicional sobre o valor da opção escolhida',
      'A partir do 4º filho: mesmo valor promocional do 3º filho por aluno'
    ]
  },
  certificateBodyText:
    'PARABÉNS. Certificamos que você conhece qual é a verdadeira educação que o seu filho tem direito e está pronto para utilizar o Ecossistema Ave Maria para que ele receba esta formação perfeita que precisa, merece e que sua família tem condições pedagógicas e financeiras para realizar.'
};

export const INITIAL_MODULES = [
  {
    id: 'mod-1',
    order: 1,
    badge: 'Módulo 01 • Fundamentos',
    title: 'A Crise Escolar e a Verdadeira Educação (Art. 205 CF)',
    subtitle: 'Por que a escola tradicional entrou em colapso, os limites da BNCC/PNLD e os 3 pilares constitucionais da educação.',
    duration: '15 min',
    infographics: [
      '/assets/infograficos/07-reflexao-01.png',
      '/assets/infograficos/20-constitucional.png',
      '/assets/infograficos/21-estrategico-tatico.png'
    ],
    summary:
      'A verdadeira educação vai muito além de decorar conteúdos para passar de ano ou seguir cartilhas padronizadas. O Artigo 205 da Constituição Federal determina que a educação é direito de todos e dever do Estado e da família, visando três objetivos inseparáveis: desenvolvimento integral da pessoa, preparo para o exercício da cidadania e qualificação para o trabalho.',
    lessons: [
      {
        title: '1.1 O Alerta Histórico e a Alegoria da Omissão',
        content:
          'Inspirado na reflexão clássica sobre o mito da caverna e na responsabilidade dos pais, o módulo mostra que "tudo o que é necessário para que o mal triunfe é que os homens bons não façam nada". Conhecer o sistema educacional permite às famílias assumirem com lucidez o protagonismo formativo dos filhos, protegendo sua integridade intelectual, moral e emocional.'
      },
      {
        title: '1.2 Os 3 Níveis da Educação Segundo o Art. 205 da Constituição',
        content:
          'No Ecossistema Ave Maria, o Art. 205 da Constituição Federal é traduzido em três níveis práticos: (1) Nível Estratégico — Pleno Desenvolvimento da Pessoa (Sabedoria e Disciplina); (2) Nível Tático — Exercício da Cidadania (Inteligência e Objetividade); (3) Nível Operacional — Qualificação para o Trabalho (Conteúdo, Saber Fazer e Responsabilidade).'
      },
      {
        title: '1.3 Independência de Material Apostilado e Padronização',
        content:
          'Ao contrário do modelo tradicional preso a apostilas caras e padronizadas que ignoram o ritmo individual de cada criança, a formação estruturada no Ecossistema Ave Maria substitui gastos extras anuais com livros e apostilas por um acompanhamento dinâmico, contextualizado e alinhado à realidade de cada estudante.'
      }
    ],
    questions: [
      {
        id: 'm1-q1',
        prompt: 'De acordo com o Artigo 205 da Constituição Federal e a estrutura do Ecossistema Ave Maria, quais são os três objetivos da verdadeira educação?',
        options: [
          'Apenas aprovação no vestibular, cumprimento de carga horária e compra de material apostilado',
          'Pleno desenvolvimento da pessoa (estratégico), preparo para o exercício da cidadania (tático) e qualificação para o trabalho (operacional)',
          'Submissão exclusiva às regras de ensino à distância (EAD) na Educação Básica e ensino técnico precoce'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Reduzir a educação a vestibular, horas-aula e apostilas ignora a formação integral da pessoa e da cidadania prevista na Constituição.',
          'Correta! O Art. 205 da CF estabelece exatamente o desenvolvimento da pessoa, o exercício da cidadania e a qualificação para o trabalho, estruturados no Ecossistema nos níveis estratégico, tático e operacional.',
          'Incorreta: O ensino à distância (EAD) não é permitido como regra substitutiva na Educação Básica tradicional, e a Constituição não trata a educação apenas como ensino técnico.'
        ]
      },
      {
        id: 'm1-q2',
        prompt: 'Na divisão pedagógica do Instituto Ave Maria que integra o Art. 205 CF, o que corresponde ao Nível Estratégico (Desenvolvimento da Pessoa)?',
        options: [
          'Sabedoria e Disciplina voltadas ao desenvolvimento humano integral',
          'Somente memorização de datas históricas para provas semestrais',
          'Compra anual de coleções de apostilas impressas de terceiros'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! O Nível Estratégico foca no pleno desenvolvimento da pessoa por meio de Sabedoria e Disciplina, antes mesmo da dimensão tática e operacional.',
          'Incorreta: Memorização mecânica isolada não desenvolve sabedoria, caráter ou disciplina pessoal.',
          'Incorreta: O Ecossistema Ave Maria justamente elimina a necessidade de gastos extras com apostilas impressas.'
        ]
      },
      {
        id: 'm1-q3',
        prompt: 'Qual vantagem financeira direta o Instituto Ave Maria destaca em relação ao material didático tradicional das escolas?',
        options: [
          'Os pais precisam comprar apostilas novas a cada bimestre por fora',
          'Zero gastos extras com material apostilado, pois o conteúdo, vídeo e suporte com IA já estão inclusos',
          'O material é vendido separadamente apenas após o 3º mês de curso'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Um dos maiores diferenciais apresentados é justamente eliminar o gasto extra recorrente com listas de livros e apostilas.',
          'Correta! Todo o conteúdo, roteiros, videoaulas e acompanhamento pela SAM-IAX estão inclusos no plano, sem custo extra de material apostilado.',
          'Incorreta: Não há venda separada obrigatória após o 3º mês; o acesso completo é liberado imediatamente na assinatura.'
        ]
      }
    ]
  },
  {
    id: 'mod-2',
    order: 2,
    badge: 'Módulo 02 • Legalidade & LDBE',
    title: 'Legalidade, Modalidades do MEC e Transição Escolar Segura',
    subtitle: 'Diferença entre Modalidade Escolar e Domiciliar, 200 dias letivos, Exame de Classificação (Art. 24 LDBE) e cancelamento seguro.',
    duration: '18 min',
    infographics: [
      '/assets/infograficos/04-modalidade-mec.png',
      '/assets/infograficos/18-estrutura.png',
      '/assets/infograficos/19-vantagens.png'
    ],
    summary:
      'Praticar o homeschool com segurança exige conhecer as regras do MEC e da Lei de Diretrizes e Bases da Educação Nacional (LDBE). Entenda como manter o padrão equivalente aos 200 dias letivos, como formalizar o cancelamento da matrícula escolar quando desejar migrar e como funciona o retorno garantido por lei via Exame de Classificação.',
    lessons: [
      {
        title: '2.1 Padrão Regular: 200 Dias Letivos e Carga Horária',
        content:
          'O padrão oficial brasileiro prevê 200 dias letivos anuais, com média de 4 aulas por dia na Educação Infantil e Ensino Fundamental (800 aulas/ano) e 6 aulas por dia no Ensino Médio (1.200 aulas/ano), controle de frequência e avaliações periódicas a cada 40 dias letivos. O SAM-EDUC organiza e registra automaticamente essas evidências para gerar relatórios consistentes dos 200 dias.'
      },
      {
        title: '2.2 Cancelamento de Matrícula e Registro de Evidências',
        content:
          'A transição da escola para a educação domiciliar deve ser feita com responsabilidade: pedido formal por escrito junto à instituição de ensino (guardando protocolo) e manutenção contínua de evidências pedagógicas (caderno fotografado em PDF na plataforma, controle de frequência e relatórios de progresso), garantindo total tranquilidade à família caso haja questionamento administrativo.'
      },
      {
        title: '2.3 Retorno Garantido à Escola: Art. 24, II, "c" da LDBE',
        content:
          'Se a família precisar ou quiser retornar para a modalidade escolar presencial em qualquer momento, a própria LDBE (Art. 24, inciso II, alínea "c") assegura a classificação em qualquer série ou etapa mediante avaliação feita pela escola (Exame de Classificação) que defina o grau de desenvolvimento e experiência do candidato, independentemente de escolarização anterior.'
      }
    ],
    questions: [
      {
        id: 'm2-q1',
        prompt: 'Qual dispositivo legal da LDBE garante o direito de o aluno ingressar ou retornar à escola na série compatível com seu nível de conhecimento, mesmo sem histórico escolar anterior?',
        options: [
          'Exame de Classificação previsto no Art. 24, inciso II, alínea "c" da LDBE',
          'Apenas autorização especial emitida por cartório local',
          'Repetição obrigatória de todas as séries desde o 1º ano do Ensino Fundamental'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! O Art. 24, II, "c" da LDBE estabelece que a classificação pode ser feita independentemente de escolarização anterior, por meio de avaliação (Exame de Classificação) feita pela escola.',
          'Incorreta: Cartórios não têm competência pedagógica para classificar estudantes em séries escolares.',
          'Incorreta: O aluno não precisa refazer séries anteriores se demonstrar conhecimento compatível no Exame de Classificação.'
        ]
      },
      {
        id: 'm2-q2',
        prompt: 'Qual é o parâmetro de dias letivos anuais e periodicidade avaliativa seguido pelo Ecossistema Ave Maria para manter o padrão equivalente ao ensino regular?',
        options: [
          '90 dias letivos por ano com apenas uma prova final opcional',
          '200 dias letivos por ano, controle diário e avaliações periódicas a cada 40 dias letivos',
          '365 dias ininterruptos sem qualquer registro de frequência'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: 90 dias fica muito abaixo do padrão nacional de 200 dias letivos.',
          'Correta! São 200 dias letivos, com 4 aulas/dia no Infantil e Fundamental (800/ano) ou 6 aulas/dia no Médio (1.200/ano), além de avaliações a cada 40 dias letivos.',
          'Incorreta: O calendário respeita 200 dias letivos e mantém controle organizado de frequência e evidências.'
        ]
      },
      {
        id: 'm2-q3',
        prompt: 'Como o Ecossistema Ave Maria orienta os pais a comprovarem a efetividade dos estudos domiciliares no dia a dia?',
        options: [
          'Por meio de evidências educacionais organizadas na plataforma (fotos do caderno em PDF, frequência e relatório de progresso dos 200 dias)',
          'Não é necessário guardar nenhum registro das atividades feitas em casa',
          'Enviando semanalmente caixas de livros impressos pelo correio ao Ministério'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! Registrar o caderno em PDF no SAM-EDUC, a frequência diária e os resultados das avaliações gera um Relatório de Progresso sólido que protege a família.',
          'Incorreta: Ficar sem registros ou evidências de aprendizagem deixa a família vulnerável caso precise comprovar a educação do filho.',
          'Incorreta: Todo o portfólio de evidências é digital, organizado na própria plataforma em PDF e relatórios.'
        ]
      }
    ]
  },
  {
    id: 'mod-3',
    order: 3,
    badge: 'Módulo 03 • Ecossistema',
    title: 'O Ecossistema Ave Maria: SAM-EDUC, Método PAI, SAM-IAX e PASS',
    subtitle: 'Como os 4 pilares tecnológicos e pedagógicos trabalham juntos para formar o cidadão autônomo ("Eu S.A.").',
    duration: '16 min',
    infographics: [
      '/assets/infograficos/03-homeschool-completo.png',
      '/assets/infograficos/11-inovacao-ia.png',
      '/assets/infograficos/22-socializacao.png',
      '/assets/infograficos/23-metodo-pai-plataforma.png'
    ],
    summary:
      'Os pais não precisam saber todas as matérias escolares nem virar professores de física, química ou filosofia. No Ecossistema Ave Maria, você conta com uma arquitetura integrada: SAM-EDUC + Método PAI + SAM-IAX + PASS = Eu S.A.',
    lessons: [
      {
        title: '3.1 SAM-EDUC e Método PAI: Curadoria e Acompanhamento',
        content:
          'O SAM-EDUC (Sistema Ave Maria Educacional) entrega o planejamento completo dia a dia, da Educação Infantil ao Ensino Médio. O Método PAI dá aos responsáveis visibilidade e gestão simples: os pais acompanham rotina, valores e metas sem precisarem dominar os conteúdos técnicos das disciplinas.'
      },
      {
        title: '3.2 SAM-IAX: A Professora Inteligência Artificial 100% Personalizada',
        content:
          'A SAM-IAX atua como tutora particular 24 horas por dia, explicando dúvidas passo a passo, adaptando exemplos à realidade e ao ritmo do estudante, dialogando de forma segura e orientando tanto no aprendizado acadêmico quanto nos exercícios de fixação.'
      },
      {
        title: '3.3 PASS (Plano de Ação e Socialização Semestral) e Projeto "Eu S.A."',
        content:
          'Um dos maiores mitos sobre o homeschool é a falta de socialização. O PASS reúne grupos em 14 fases evolutivas (de Despertar, Autoconfiança, Marujos, Navegadores até Guardiões e Soldados), gratuitamente para alunos SAM-EDUC + Método PAI, desenvolvendo liderança, convivência saudável e culminando no "Livro da sua VIDA" (13 capítulos) para o projeto Eu S.A.'
      }
    ],
    questions: [
      {
        id: 'm3-q1',
        prompt: 'Qual equação resume a integração completa dos pilares do Instituto Ave Maria?',
        options: [
          'Apostila Impressa + Prova Surpresa = Escola Tradicional',
          'SAM-EDUC + Método PAI + SAM-IAX + PASS = Eu S.A.',
          'Apenas videoaulas gravadas sem acompanhamento familiar ou socialização'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Esse modelo representa exatamente o paradigma tradicional que o Instituto supera.',
          'Correta! O Ecossistema une a base curricular organizada (SAM-EDUC), a condução familiar (Método PAI), a tutoria inteligente (SAM-IAX) e a socialização estruturada (PASS) para formar o projeto Eu S.A.',
          'Incorreta: Vídeos isolados sem tutoria ativa, gestão familiar e socialização em grupo não formam um ecossistema completo.'
        ]
      },
      {
        id: 'm3-q2',
        prompt: 'Como o Ecossistema Ave Maria resolve a questão da socialização dos estudantes em homeschool?',
        options: [
          'Com o PASS (Plano de Ação e Socialização Semestral em Grupo), gratuito para alunos, estruturado em fases e com produção do "Livro da sua VIDA"',
          'Proibindo o contato do estudante com outros jovens até os 18 anos',
          'Cobrando uma mensalidade extra de R$ 1.500 apenas para eventos recreativos'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! O PASS organiza grupos semestrais em 14 fases progressivas (como Despertar, Marujos, Navegadores, Guardiões) com foco em caráter, convivência e protagonismo, sem custo adicional para os alunos do ecossistema.',
          'Incorreta: O homeschool no Instituto Ave Maria estimula socialização saudável, intencional e orientada por valores.',
          'Incorreta: O PASS é gratuito para estudantes matriculados no SAM-EDUC + Método PAI.'
        ]
      },
      {
        id: 'm3-q3',
        prompt: 'Qual é o papel dos pais dentro do Método PAI ao utilizar a plataforma?',
        options: [
          'Precisam ter diploma de licenciatura em todas as 12 matérias escolares para poder ensinar',
          'Atuam como gestores e guardiões da rotina e dos valores, enquanto o SAM-EDUC e a SAM-IAX conduzem a explicação técnica dos conteúdos',
          'Devem elaborar sozinhos todas as provas e planos anuais do zero sem apoio do sistema'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Os pais não precisam ser especialistas em cada matéria; o ecossistema fornece a curadoria curricular e a professora IA.',
          'Correta! A família acompanha disciplina, rotina e valores humanos, apoiada integralmente pelo conteúdo estruturado e pela SAM-IAX.',
          'Incorreta: Planos diários, conteúdos, videoaulas e avaliações periódicas já vêm estruturados na plataforma.'
        ]
      }
    ]
  },
  {
    id: 'mod-4',
    order: 4,
    badge: 'Módulo 04 • Didática na Prática',
    title: 'Rotina da Aula (~30 min), Roteiro de Conteúdo e Metodologia de Projeto',
    subtitle: 'Como funciona uma aula em 3 passos (Origem, Utilidade e Métodos), caderno manuscrito em PDF e aprendizado ativo.',
    duration: '15 min',
    infographics: [
      '/assets/infograficos/08-como-funciona.png',
      '/assets/infograficos/09-como-aprende.png',
      '/assets/infograficos/10-projeto.png'
    ],
    summary:
      'Por que um aluno em casa aprende mais em menos tempo do que passando 5 horas em uma sala lotada? Porque a aula no Método PAI segue um roteiro científico de foco, registro manuscrito e aplicação em projetos reais.',
    lessons: [
      {
        title: '4.1 A Rotina de ~30 Minutos por Aula',
        content:
          'Cada aula segue uma sequência objetiva com duração média de 30 minutos: (1) Teoria clara para compreensão do conceito; (2) Videoaula objetiva de aprofundamento; (3) Exercícios de Fixação registrados no caderno físico pelo próprio aluno, evitando fadiga cognitiva e uso passivo de telas.'
      },
      {
        title: '4.2 O Roteiro Tríplice: Origem, Utilidade e Métodos',
        content:
          'Todo conteúdo relevante responde a três perguntas essenciais: (1) Origem (Sabedoria — de onde veio esse conhecimento?); (2) Utilidade (Inteligência — para que isso serve na vida real?); (3) Métodos (Saber Fazer — como aplicar na prática?). Assim o aluno não apenas memoriza, mas domina o assunto.'
      },
      {
        title: '4.3 Metodologia de Projeto e Registro Manuscrito em PDF',
        content:
          'Ao escrever à mão no caderno, fotografar e enviar o PDF na plataforma SAM-EDUC, o cérebro consolida a memória motora e intelectual. Complementada pela Metodologia de Projeto, a teoria ganha aplicação concreta em desafios investigativos alinhados aos objetivos da família.'
      }
    ],
    questions: [
      {
        id: 'm4-q1',
        prompt: 'Qual é a sequência prática da Rotina da Aula no Método PAI (com duração aproximada de 30 minutos por aula)?',
        options: [
          '5 horas seguidas de cópia da lousa sem intervalo ou diálogo',
          'Teoria estruturada, Videoaula e Exercícios de Fixação com registro no caderno',
          'Apenas jogos aleatórios sem base teórica nem anotações'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Longas horas de exposição passiva dispersam a atenção e geram cansaço improdutivo.',
          'Correta! A tríade Teoria + Videoaula + Exercícios de Fixação em blocos focados de cerca de 30 minutos maximiza retenção e autonomia.',
          'Incorreta: O método valoriza base teórica sólida, consolidação em caderno físico e fixação intencional.'
        ]
      },
      {
        id: 'm4-q2',
        prompt: 'Quais são os três eixos do Roteiro do Conteúdo que tornam o aprendizado significativo no Ecossistema Ave Maria?',
        options: [
          'Origem (Sabedoria), Utilidade (Inteligência) e Métodos (Saber Fazer)',
          'Decoreba, Prova Única e Esquecimento',
          'Apenas leitura silenciosa sem questionar aplicação prática'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! Compreender a Origem gera sabedoria, entender a Utilidade ativa a inteligência e dominar os Métodos desenvolve o saber fazer.',
          'Incorreta: O objetivo do método é justamente superar a decoreba descartável.',
          'Incorreta: O roteiro conecta teoria à utilidade prática e à execução.'
        ]
      },
      {
        id: 'm4-q3',
        prompt: 'Por que o Ecossistema solicita que o estudante utilize caderno físico e suba a foto em PDF para o SAM-EDUC?',
        options: [
          'Porque o sistema não possui banco de dados digital',
          'Para unir retenção cognitiva da escrita manual à criação de evidências educacionais organizadas no Relatório de Progresso',
          'Para obrigar os pais a comprarem impressoras industriais'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: A plataforma digital é robusta; o caderno físico tem função neurocognitiva e documental.',
          'Correta! Escrever manualmente aprofunda a aprendizagem, e arquivar em PDF no SAM-EDUC compõe o histórico e as evidências oficiais dos 200 dias letivos.',
          'Incorreta: Basta fotografar o caderno comum com um celular comum e enviar pela plataforma.'
        ]
      }
    ]
  },
  {
    id: 'mod-5',
    order: 5,
    badge: 'Módulo 05 • Inclusão & Talentos',
    title: 'Personalização 100%, Viajantes, Atletas e PAT (TEA, TDAH, Down)',
    subtitle: 'Como o Ecossistema adapta ritmo, rotina e linguagem para famílias na estrada, atletas, artistas e alunos neurodivergentes.',
    duration: '15 min',
    infographics: [
      '/assets/infograficos/14-atletas-artistas.png',
      '/assets/infograficos/15-autismo-down.png',
      '/assets/infograficos/12-preparacao.png'
    ],
    summary:
      'Cada criança é única. Enquanto a escola padroniza todos na mesma velocidade, o homeschool no Ecossistema Ave Maria respeita horários de treinos, viagens familiares, vocações artísticas e necessidades neuropsicopedagógicas como TEA, TDAH, Dislexia e Síndrome de Down.',
    lessons: [
      {
        title: '5.1 SAM-EDUC na Estrada, Atletas e Artistas',
        content:
          'Famílias que viajam a trabalho, missionários, motorhomes, atletas de alto rendimento e jovens artistas encontram flexibilidade total de horário e local. É possível estudar no contraturno de treinos, competições ou deslocamentos sem perder aulas nem qualidade acadêmica.'
      },
      {
        title: '5.2 PAT — Pais de Alunos Talentosos (TEA, TDAH, Down e Dislexia)',
        content:
          'O programa PAT acolhe pais e alunos neurodivergentes valorizando 8 forças centrais observadas no desenvolvimento: Rápido aprendizado em áreas de interesse, Pensamento lógico, Rotina organizada, Memória, Criatividade, Perseverança, Integridade e Honestidade, com apoio adaptado pela SAM-IAX no ritmo exato do estudante.'
      },
      {
        title: '5.3 Super Autores & Clube da Escrita',
        content:
          'Estímulo contínuo à leitura, expressão escrita e criação autoral, transformando o aluno de consumidor passivo de telas em autor capaz de estruturar ideias claras e argumentos consistentes.'
      }
    ],
    questions: [
      {
        id: 'm5-q1',
        prompt: 'Qual programa do Ecossistema Ave Maria é especialmente voltado ao suporte de famílias com filhos no espectro autista (TEA), TDAH, Dislexia ou Síndrome de Down?',
        options: [
          'PAT — Pais de Alunos Talentosos, focado em rotina organizada, forças cognitivas e adaptação personalizada',
          'Exclusão automática da plataforma por não acompanhar turma presencial',
          'Substituição total de qualquer rotina educacional por telas sem supervisão'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! O PAT (Pais de Alunos Talentosos) adapta ritmo, estímulos e rotina com apoio da SAM-IAX, respeitando e potenciando talentos como memória, lógica, criatividade e perseverança.',
          'Incorreta: O Ecossistema foi desenhado exatamente para incluir e respeitar ritmos individuais que a sala padronizada costuma segregar.',
          'Incorreta: A rotina organizada e o acompanhamento familiar são pilares essenciais do PAT.'
        ]
      },
      {
        id: 'm5-q2',
        prompt: 'Como famílias em viagem ("SAM-EDUC na Estrada"), jovens atletas e artistas se beneficiam do método?',
        options: [
          'Precisam desistir do esporte ou da arte para assistir aula presencial fixa das 7h às 12h',
          'Podem adequar os horários das ~30 min/aula à agenda de treinos, competições, ensaios e deslocamentos, mantendo o calendário anual',
          'Ficam dispensados de aprender Matemática e Linguagens'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Um dos principais objetivos do programa é justamente permitir que o jovem desenvolva seu talento esportivo, artístico ou vida em movimento sem abandonar os estudos.',
          'Correta! A flexibilidade geográfica e de horário mantém a continuidade escolar com alta performance.',
          'Incorreta: Todas as áreas do conhecimento permanecem contempladas no currículo.'
        ]
      },
      {
        id: 'm5-q3',
        prompt: 'Quais destas virtudes e potencialidades fazem parte do olhar formativo do programa PAT junto aos estudantes?',
        options: [
          'Rápido aprendizado, pensamento lógico, rotina organizada, memória, criatividade, perseverança, integridade e honestidade',
          'Competição destrutiva e ocultação de dificuldades individuais',
          'Padronização rígida obrigando todos a responderem no mesmo segundo'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! O PAT trabalha o desenvolvimento integral a partir dessas oito características e forças individuais em ambiente familiar seguro.',
          'Incorreta: O ambiente domiciliar elimina bullying e comparações humilhantes, focando no progresso real do aluno.',
          'Incorreta: Personalização respeita o tempo neural e cognitivo próprio de cada estudante.'
        ]
      }
    ]
  },
  {
    id: 'mod-6',
    order: 6,
    badge: 'Módulo 06 • Certificação MEC',
    title: 'Certificação Oficial do Ensino Médio: ENCCEJA e ENEM (Portaria 382/2025)',
    subtitle: 'Como seu filho conquista o diploma oficial reconhecido pelo MEC no Brasil e no exterior, e o papel do preparatório incluso.',
    duration: '16 min',
    infographics: [
      '/assets/infograficos/13-certificado-mec.png',
      '/assets/infograficos/17-encceja-enem-whats.png',
      '/assets/infograficos/05-ia-professora.png'
    ],
    summary:
      'Uma dúvida frequente das famílias é: "Como meu filho recebe um certificado oficial válido para faculdade e concursos sem frequentar escola tradicional?". A legislação brasileira garante vias oficiais e gratuitas de certificação pelo MEC.',
    lessons: [
      {
        title: '6.1 ENEM como Certificador Oficial (Portaria MEC nº 382 de 2025)',
        content:
          'Com a Portaria 382 de 2025 do MEC, o ENEM voltou a certificar a conclusão do Ensino Médio. Para obter o certificado via ENEM, o candidato precisa ter no mínimo 18 anos completos na data da primeira prova, atingir pelo menos 450 pontos em cada uma das quatro áreas de conhecimento e alcançar 500 pontos ou mais na Redação, solicitando o documento ao INEP ou órgãos conveniados.'
      },
      {
        title: '6.2 ENCCEJA: Continuidade, Rigor e Equivalência Legal',
        content:
          'O ENCCEJA (Exame Nacional para Certificação de Competências de Jovens e Adultos) continua plenamente ativo e com o mesmo valor legal do diploma emitido por qualquer escola pública ou privada do Brasil — sendo, junto com o ENEM, aceito tanto em universidades brasileiras quanto em processos de validação no exterior, porém com uma abordagem avaliativa objetiva e acessível.'
      },
      {
        title: '6.3 Preparatório Grátis Incluso para o Ensino Médio',
        content:
          'Na assinatura do Ensino Médio no Ecossistema Ave Maria, o preparatório direcionado para ENEM, ENCCEJA e Vestibulares já está incluído gratuitamente, com cronogramas aula a aula e acompanhamento da SAM-IAX.'
      }
    ],
    questions: [
      {
        id: 'm6-q1',
        prompt: 'Segundo a Portaria 382 de 2025 do MEC, quais critérios mínimos no ENEM permitem obter a certificação oficial de conclusão do Ensino Médio?',
        options: [
          'Ter 18 anos completos na data da primeira prova, mínimo de 450 pontos em cada área do conhecimento e mínimo de 500 pontos na Redação',
          'Apenas pagar uma taxa administrativa sem fazer nenhuma prova',
          'Tirar nota zero na Redação e 200 pontos em apenas uma área'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correta! A Portaria 382/2025 exige 18 anos ou mais na data da 1ª prova, ao menos 450 pontos em cada área objetiva e 500+ pontos na Redação.',
          'Incorreta: A certificação exige comprovação real de competências nas provas oficiais do INEP.',
          'Incorreta: Pontuações abaixo de 450 nas áreas ou abaixo de 500 na Redação não permitem a certificação da etapa.'
        ]
      },
      {
        id: 'm6-q2',
        prompt: 'Qual é o valor jurídico do certificado obtido via ENCCEJA em comparação com o diploma escolar presencial?',
        options: [
          'Vale apenas para cursos livres e não serve para faculdade',
          'Tem exatamente o mesmo valor oficial do diploma de conclusão do Ensino Médio no Brasil e é reconhecido para universidades e exterior',
          'Só tem validade por 12 meses após a emissão'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: O certificado do ENCCEJA permite ingresso em universidades, concursos públicos e cursos técnicos normalmente.',
          'Correta! É uma certificação oficial do Estado brasileiro (MEC/INEP) com plena equivalência legal nacional e aceitação internacional.',
          'Incorreta: O diploma de conclusão do Ensino Médio é definitivo e não expira.'
        ]
      },
      {
        id: 'm6-q3',
        prompt: 'Como os alunos do Ensino Médio no Ecossistema Ave Maria se preparam para o ENEM, ENCCEJA e Vestibulares?',
        options: [
          'Precisam contratar um cursinho externo separado e caro',
          'Já recebem o preparatório específico incluso gratuitamente no plano, integrado com aulas estruturadas e SAM-IAX',
          'Não recebem orientações de redação nem de humanas'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorreta: Um dos benefícios garantidos na oferta do Instituto é justamente evitar gastos extras com cursinhos e apostilas.',
          'Correta! O preparatório completo para ENEM, ENCCEJA e Vestibulares já integra o plano do Ensino Médio sem custo adicional.',
          'Incorreta: Todas as competências, incluindo Filosofia, Ciências Humanas e Redação, fazem parte do roteiro aula a aula.'
        ]
      }
    ]
  }
];
