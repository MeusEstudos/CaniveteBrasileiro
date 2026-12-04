/* Catálogo inicial do Canivete Brasileiro.
 * Fonte: "Listagem de algumas ferramentas.md".
 * Carregado apenas na primeira abertura do app (ou ao restaurar o catálogo inicial).
 */
(function (global) {
  'use strict';

  const C = {
    ADM: 'Administração de Empresas e Estratégia',
    PLAN: 'Planejamento, Execução e Produtividade',
    UX: 'UX/UI Design, Pesquisa e Inovação de Produto',
    AGIL: 'Metodologias Ágeis e Gestão de Projetos',
    PROD: 'Engenharia de Produção, Qualidade e Operações'
  };

  const CATEGORY_INFO = {
    [C.ADM]: 'Ferramentas conceituais de diagnóstico organizacional, modelagem de negócios, definição de metas e análise competitiva.',
    [C.PLAN]: 'Métodos de priorização, gestão do tempo, estruturação de planos de ação e divisão de responsabilidades.',
    [C.UX]: 'Abordagens centradas no usuário para descoberta de problemas, arquitetura de informação, usabilidade e validação de soluções.',
    [C.AGIL]: 'Frameworks iterativos, preditivos e híbridos para conduzir o desenvolvimento de produtos e projetos complexos.',
    [C.PROD]: 'Sistemas industriais, filosofias de eficiência operacional e ferramentas de controle estatístico e análise de causa raiz.'
  };

  const SHORT = {
    [C.ADM]: 'Estratégia',
    [C.PLAN]: 'Produtividade',
    [C.UX]: 'UX e Produto',
    [C.AGIL]: 'Ágil e Projetos',
    [C.PROD]: 'Qualidade e Operações'
  };

  // [id, nome, descrição, categoria, tags, link]
  const RAW = [
    // 1. Administração de Empresas e Estratégia
    ['swot', 'Análise SWOT (FOFA)', 'Matriz de diagnóstico estratégico que cruza Forças e Fraquezas (ambiente interno) com Oportunidades e Ameaças (ambiente externo).', C.ADM, ['Diagnóstico', 'Estratégia', 'Planejamento'], 'https://asana.com/pt/resources/swot-analysis'],
    ['bmc', 'Business Model Canvas (BMC)', 'Quadro visual de 9 blocos criado por Alexander Osterwalder para estruturar, visualizar e inovar modelos de negócio em uma página.', C.ADM, ['Modelo de Negócio', 'Canvas', 'Inovação'], 'https://www.strategyzer.com/library/the-business-model-canvas'],
    ['vpc', 'Value Proposition Canvas', 'Ferramenta complementar ao BMC que alinha o perfil do cliente (dores, ganhos e tarefas) com a entrega de valor do produto.', C.ADM, ['Proposta de Valor', 'Cliente', 'Produto'], 'https://www.strategyzer.com/library/the-value-proposition-canvas'],
    ['porter', '5 Forças de Porter', 'Framework de análise competitiva que avalia a atratividade de um setor (rivais, novos entrantes, substitutos, fornecedores e compradores).', C.ADM, ['Competitividade', 'Mercado', 'Estratégia'], 'https://pt.wikipedia.org/wiki/Cinco_for%C3%A7as_de_Porter'],
    ['bcg', 'Matriz BCG', 'Ferramenta de análise de portfólio que classifica produtos conforme participação e crescimento de mercado (Estrela, Vaca Leiteira, etc.).', C.ADM, ['Portfólio', 'Crescimento', 'Marketing'], 'https://pt.wikipedia.org/wiki/Matriz_BCG'],
    ['pestel', 'Análise PESTEL', 'Método de mapeamento macroambiental que avalia fatores Políticos, Econômicos, Sociais, Tecnológicos, Ecológicos e Legais.', C.ADM, ['Macroambiente', 'Riscos', 'Planejamento'], 'https://www.canva.com/pt_br/quadros-brancos/analise-pestel/'],
    ['bsc', 'Balanced Scorecard (BSC)', 'Sistema de gestão estratégica que traduz a visão da empresa em indicadores sob 4 perspectivas: Financeira, Clientes, Processos e Aprendizado.', C.ADM, ['KPIs', 'Governança', 'Indicadores'], 'https://balancedscorecard-org.translate.goog/bsc-basics-overview/?_x_tr_sl=en&_x_tr_tl=pt&_x_tr_hl=pt&_x_tr_pto=tc'],
    ['okr', 'OKR (Objectives and Key Results)', 'Metodologia de desdobramento de metas que conecta objetivos qualitativos ambiciosos a resultados-chave mensuráveis.', C.ADM, ['Metas', 'Alinhamento', 'Performance'], 'https://www.whatmatters.com'],
    ['ansoff', 'Matriz Ansoff', 'Matriz de expansão empresarial que define estratégias de crescimento cruzando produtos e mercados (novos ou existentes).', C.ADM, ['Expansão', 'Crescimento', 'Portfólio'], 'https://hbr.org'],
    ['oceano-azul', 'Estratégia do Oceano Azul', 'Framework que propõe criar novos espaços de mercado incontestados por meio da inovação de valor e da Matriz ERIC.', C.ADM, ['Diferenciação', 'Inovação', 'Mercado'], 'https://www.blueoceanstrategy.com'],

    // 2. Planejamento, Execução e Produtividade
    ['5w2h', '5W2H', 'Checklist estruturado de plano de ação baseado em 7 perguntas: O quê, Por quê, Onde, Quando, Quem, Como e Quanto custa.', C.PLAN, ['Plano de Ação', 'Execução', 'Checklist'], 'https://sebrae.com.br'],
    ['eisenhower', 'Matriz de Eisenhower', 'Método de priorização que classifica tarefas em 4 quadrantes conforme urgência e importância (Fazer, Agendar, Delegar, Eliminar).', C.PLAN, ['Priorização', 'Gestão do Tempo', 'Decisão'], 'https://www.eisenhower.me'],
    ['gtd', 'GTD (Getting Things Done)', 'Metodologia de produtividade pessoal criada por David Allen em 5 etapas: Capturar, Esclarecer, Organizar, Refletir e Engajar.', C.PLAN, ['Produtividade', 'Organização', 'Fluxo'], 'https://gettingthingsdone.com'],
    ['pomodoro', 'Técnica Pomodoro', 'Método de gerenciamento de tempo que alterna ciclos de foco profundo (25 minutos) com pausas curtas (5 minutos).', C.PLAN, ['Foco', 'Rotina', 'Gestão do Tempo'], 'https://www.francescocirillo.com/products/the-pomodoro-technique'],
    ['smart', 'Método SMART', 'Critério para definição de objetivos Específicos, Mensuráveis, Atingíveis, Relevantes e Temporais.', C.PLAN, ['Metas', 'Clareza', 'Planejamento'], 'https://www.mindtools.com/a4wo118/smart-goals'],
    ['raci', 'Matriz RACI', 'Matriz de governança que define papéis em projetos: Responsável pela execução, Aprovador, Consultado e Informado.', C.PLAN, ['Governança', 'Papéis', 'Equipes'], 'https://www.pmi.org'],
    ['pareto', 'Princípio de Pareto (80/20)', 'Método analítico que identifica os 20% de causas ou esforços responsáveis por 80% dos resultados ou problemas.', C.PLAN, ['Análise', 'Eficiência', 'Priorização'], 'https://asq.org/quality-resources/pareto'],
    ['timeboxing', 'Timeboxing', 'Técnica de execução que aloca blocos fixos de tempo na agenda para cada entrega, evitando o perfeccionismo improdutivo.', C.PLAN, ['Agenda', 'Foco', 'Execução'], 'https://hbr.org'],

    // 3. UX/UI Design, Pesquisa e Inovação de Produto
    ['design-thinking', 'Design Thinking', 'Abordagem centrada no ser humano para resolver problemas complexos em 5 fases: Empatia, Definição, Ideação, Prototipação e Teste.', C.UX, ['Inovação', 'Empatia', 'Ideação'], 'https://designthinking.ideo.com'],
    ['double-diamond', 'Double Diamond (Duplo Diamante)', 'Modelo de processo de design dividido em Descobrir, Definir, Desenvolver e Entregar, alternando pensamento divergente e convergente.', C.UX, ['Discovery', 'Delivery', 'Processo'], 'https://www.designcouncil.org.uk/our-resources/the-double-diamond/'],
    ['design-sprint', 'Design Sprint', 'Processo intensivo de 5 dias criado pelo Google Ventures para prototipar e testar ideias de negócio com usuários reais.', C.UX, ['Prototipagem', 'Validação', '5 Dias'], 'https://www.gv.com/sprint/'],
    ['jtbd', 'Jobs to Be Done (JTBD)', 'Framework que investiga o progresso funcional, social e emocional que o cliente busca alcançar ao "contratar" um produto.', C.UX, ['Pesquisa', 'Comportamento', 'Produto'], 'https://www.christenseninstitute.org/theory/jobs-to-be-done/'],
    ['jornada', 'Mapa de Jornada do Usuário', 'Representação visual das etapas, pontos de contato, emoções e pontos de atrito de um usuário ao interagir com um serviço.', C.UX, ['UX Research', 'Experiência', 'Mapeamento'], 'https://www.nngroup.com/articles/journey-mapping-101/'],
    ['mapa-empatia', 'Mapa de Empatia', 'Ferramenta colaborativa que sintetiza o perfil do usuário mapeando o que ele pensa, sente, vê, fala, faz, suas dores e ganhos.', C.UX, ['Empatia', 'Personas', 'Discovery'], 'https://www.strategyzer.com'],
    ['nielsen', 'Heurísticas de Nielsen', 'Conjunto de 10 princípios clássicos de usabilidade utilizados para auditar e diagnosticar falhas em interfaces digitais.', C.UX, ['Usabilidade', 'UI Design', 'Avaliação'], 'https://www.nngroup.com/articles/ten-usability-heuristics/'],
    ['atomic-design', 'Atomic Design', 'Metodologia criada por Brad Frost para estruturar Design Systems escaláveis em Átomos, Moléculas, Organismos, Templates e Páginas.', C.UX, ['Design System', 'UI Design', 'Arquitetura'], 'https://atomicdesign.bradfrost.com'],
    ['card-sorting', 'Card Sorting', 'Método participativo de pesquisa utilizado para estruturar a arquitetura de informação e menus segundo o modelo mental do usuário.', C.UX, ['Arquitetura de Informação', 'UX', 'Navegação'], 'https://www.nngroup.com/articles/card-sorting-definition/'],
    ['service-blueprint', 'Service Blueprint', 'Diagrama operacional que conecta a jornada visível do cliente (frontstage) aos processos internos e sistemas de suporte (backstage).', C.UX, ['Design de Serviço', 'Processos', 'UX'], 'https://www.nngroup.com/articles/service-blueprints-definition/'],

    // 4. Metodologias Ágeis e Gestão de Projetos
    ['scrum', 'Scrum', 'Framework ágil baseado em ciclos curtos (Sprints), papéis definidos (PO, Scrum Master, Devs) e eventos de inspeção e adaptação.', C.AGIL, ['Ágil', 'Sprints', 'Iterativo'], 'https://scrumguides.org'],
    ['kanban', 'Kanban (Método Kanban)', 'Método de gestão visual de fluxo de trabalho que limita o trabalho em progresso (WIP) para eliminar gargalos e otimizar entregas.', C.AGIL, ['Fluxo Contínuo', 'WIP', 'Lean'], 'https://kanban.university'],
    ['lean-startup', 'Lean Startup', 'Metodologia para desenvolver negócios e produtos sob alta incerteza através do ciclo Construir-Medir-Aprender e validação de MVP.', C.AGIL, ['MVP', 'Validação', 'Startups'], 'http://theleanstartup.com'],
    ['shape-up', 'Shape Up', 'Método de desenvolvimento de produto criado pela Basecamp que substitui backlogs extensos por ciclos de 6 semanas e apetite de risco.', C.AGIL, ['Produto', 'Ciclos', 'Autonomia'], 'https://basecamp.com/shapeup'],
    ['safe', 'SAFe (Scaled Agile Framework)', 'Framework estruturado para escalar práticas ágeis e Lean em grandes corporações com múltiplos times sincronizados.', C.AGIL, ['Agile em Escala', 'Enterprise', 'Portfólio'], 'https://scaledagileframework.com'],
    ['xp', 'Extreme Programming (XP)', 'Metodologia ágil voltada à excelência técnica no desenvolvimento de software (TDD, Pair Programming, Integração Contínua).', C.AGIL, ['Engenharia', 'Qualidade', 'Ágil'], 'https://www.agilealliance.org/glossary/xp/'],
    ['pmbok', 'PMBOK (Guia PMI)', 'Conjunto global de padrões e boas práticas para gerenciamento tradicional (preditivo), ágil e híbrido de projetos.', C.AGIL, ['PMO', 'Escopo', 'Governança'], 'https://www.pmi.org/pmbok-guide-standards'],
    ['prince2', 'PRINCE2', 'Método estruturado de gestão de projetos baseado em processos, justificativa contínua de negócio e divisão em estágios gerenciáveis.', C.AGIL, ['Governança', 'Processos', 'Projetos'], 'https://www.peoplecert.org/browse-certifications/project-programme-and-portfolio-management/PRINCE2-2'],

    // 5. Engenharia de Produção, Qualidade e Operações
    ['lean-manufacturing', 'Lean Manufacturing', 'Filosofia originada no Sistema Toyota de Produção focada na eliminação sistemática dos 7 desperdícios (Muda) e fluxo puxado.', C.PROD, ['Toyotismo', 'Desperdício Zero', 'Manufatura'], 'https://www.lean.org'],
    ['six-sigma', 'Six Sigma (Seis Sigma)', 'Metodologia orientada a dados (ciclo DMAIC) para eliminar defeitos e reduzir a variabilidade de processos industriais e de serviços.', C.PROD, ['Estatística', 'DMAIC', 'Qualidade'], 'https://asq.org/quality-resources/six-sigma'],
    ['pdca', 'Ciclo PDCA', 'Método iterativo de controle e melhoria contínua de processos dividido em 4 fases: Plan (Planejar), Do (Fazer), Check (Checar), Act (Agir).', C.PROD, ['Melhoria Contínua', 'Processos', 'Controle'], 'https://deming.org'],
    ['toc', 'Teoria das Restrições (TOC)', 'Filosofia de gestão de Eliyahu Goldratt que identifica e gerencia o principal gargalo (restrição) que limita o ganho de todo o sistema.', C.PROD, ['Gargalos', 'Fluxo', 'Throughput'], 'https://www.tocico.org'],
    ['kaizen', 'Kaizen', 'Filosofia japonesa de melhoria contínua diária e incremental envolvendo todos os níveis hierárquicos da operação.', C.PROD, ['Cultura', 'Melhoria Contínua', 'Chão de Fábrica'], 'https://kaizen.com'],
    ['5s', 'Programa 5S', 'Metodologia de organização, limpeza e padronização do ambiente de trabalho (Seiri, Seiton, Seiso, Seiketsu, Shitsuke).', C.PROD, ['Padronização', 'Organização', 'Segurança'], 'https://www.juse.or.jp/english/'],
    ['ishikawa', 'Diagrama de Ishikawa', 'Ferramenta visual de causa e efeito (Espinha de Peixe) que categoriza causas de problemas nos 6Ms (Método, Máquina, Mão de Obra, etc.).', C.PROD, ['Causa Raiz', 'Qualidade', 'Diagnóstico'], 'https://asq.org/quality-resources/fishbone'],
    ['5-porques', '5 Porquês (5 Whys)', 'Técnica investigativa de análise de causa raiz que consiste em perguntar "por quê?" sucessivamente até encontrar a origem real de uma falha.', C.PROD, ['Causa Raiz', 'Lean', 'Resolução de Problemas'], 'https://www.lean.org/lexicon-terms/5-whys/'],
    ['vsm', 'VSM (Value Stream Mapping)', 'Mapeamento do Fluxo de Valor: ferramenta Lean para visualizar todo o percurso de materiais e informações desde o fornecedor até o cliente.', C.PROD, ['Fluxo de Valor', 'Lead Time', 'Processos'], 'https://www.lean.org/lexicon-terms/value-stream-mapping/'],
    ['tpm', 'TPM (Manutenção Produtiva Total)', 'Sistema de gestão industrial que busca zero quebras, zero defeitos e máxima Eficiência Global do Equipamento (OEE).', C.PROD, ['Manutenção', 'OEE', 'Confiabilidade'], 'https://www.jipm.or.jp/en/'],
    ['jit', 'Just-in-Time (JIT)', 'Sistema de produção puxada onde insumos e produtos são fabricados ou entregues apenas na quantidade e no momento exatos da demanda.', C.PROD, ['Estoque Zero', 'Logística', 'Demanda'], 'https://www.lean.org/lexicon-terms/just-in-time-production/'],
    ['fmea', 'FMEA', 'Análise de Modo e Efeitos de Falha: método preventivo de engenharia para mapear falhas potenciais em produtos ou processos e priorizar ações.', C.PROD, ['Prevenção', 'Riscos', 'Engenharia'], 'https://asq.org/quality-resources/fmea']
  ];

  function buildSeedTools() {
    const now = Date.now();
    return RAW.map(([id, name, description, category, tags, link], i) => ({
      id: 'seed-' + id,
      name,
      description,
      category,
      tags: tags.slice(),
      link,
      favorite: false,
      createdAt: now - i, // mantém a ordem original da listagem
      updatedAt: now - i
    }));
  }

  global.CaniveteSeed = {
    VERSION: 1,
    CATEGORIES: Object.values(C),
    CATEGORY_INFO,
    SHORT,
    buildSeedTools
  };
})(self);
