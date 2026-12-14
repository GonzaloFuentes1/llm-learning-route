/* LatamGPT — datos del agente Índice (es/pt). Editable sin build. */
window.LATAMGPT_AGENT_DATA = {
  strings: {
    es: {
      agentName: 'Índice',
      open: 'Abrir la guía Índice',
      close: 'Cerrar',
      greeting: '¡Hola! Soy Índice, tu guía del Engineering Hub. Puedo mostrarte el sitio paso a paso o responder dudas básicas sobre la ruta, las guías y el roadmap.',
      startTour: 'Hazme un tour',
      browse: 'Preguntas frecuentes',
      listen: 'Leer en voz alta',
      listenUnsupported: 'Este navegador no permite voz',
      pdf: 'Guía rápida en PDF',
      tourStart: 'Empezar tour',
      tourNext: 'Siguiente',
      tourPrev: 'Anterior',
      tourFinish: 'Terminar',
      tourSkip: 'Saltar tour',
      tourDone: 'Tour completo',
      tourDoneBody: 'Ya conoces lo principal del sitio. ¿Quieres que te lleve a algún lugar?',
      stepOf: 'Paso {i} de {n}',
      back: 'Volver al inicio',
      backShort: 'Volver',
      simple: 'Simple',
      normal: 'Normal',
      deep: 'A fondo',
      related: 'Sigue explorando',
      links: 'Enlaces útiles',
      depthLabel: 'Profundidad de la respuesta',
      guideTip: 'Haz clic en cualquier párrafo para escuchar desde ahí.',
      unavailable: 'No disponible'
    },
    pt: {
      agentName: 'Índice',
      open: 'Abrir o guia Índice',
      close: 'Fechar',
      greeting: 'Olá! Sou o Índice, seu guia do Engineering Hub. Posso mostrar o site passo a passo ou responder dúvidas básicas sobre a rota, as guias e o roadmap.',
      startTour: 'Fazer um tour',
      browse: 'Perguntas frequentes',
      listen: 'Ouvir em voz alta',
      listenUnsupported: 'Este navegador não suporta voz',
      pdf: 'Guia rápida em PDF',
      tourStart: 'Começar tour',
      tourNext: 'Próximo',
      tourPrev: 'Anterior',
      tourFinish: 'Terminar',
      tourSkip: 'Pular tour',
      tourDone: 'Tour concluído',
      tourDoneBody: 'Você já conhece o principal do site. Quer que eu te leve a algum lugar?',
      stepOf: 'Passo {i} de {n}',
      back: 'Voltar ao início',
      backShort: 'Voltar',
      simple: 'Simples',
      normal: 'Normal',
      deep: 'A fundo',
      related: 'Continue explorando',
      links: 'Links úteis',
      depthLabel: 'Profundidade da resposta',
      guideTip: 'Clique em qualquer parágrafo para ouvir a partir dali.',
      unavailable: 'Indisponível'
    }
  },

  tour: {
    hub: [
      {
        selector: '.hero',
        title: { es: 'Portada del hub', pt: 'Capa do hub' },
        body: {
          es: 'Aquí empieza todo: la ruta de aprendizaje de LLMs con foco en español y portugués, de fundamentos a SOTA 2026.',
          pt: 'Aqui começa tudo: a rota de aprendizagem de LLMs com foco em espanhol e português, dos fundamentos ao SOTA 2026.'
        }
      },
      {
        selector: '.stages',
        title: { es: 'La ruta en 7 etapas', pt: 'A rota em 7 etapas' },
        body: {
          es: 'Es el pipeline completo de un LLM. Cada tarjeta te lleva a su bloque dentro del roadmap.',
          pt: 'É o pipeline completo de um LLM. Cada cartão leva ao seu bloco dentro do roadmap.'
        }
      },
      {
        selector: '#guias .toolbar',
        title: { es: 'Busca y filtra', pt: 'Busque e filtre' },
        body: {
          es: 'Filtra las guías por nivel (Básico, Core, Avanzado) o escribe para encontrar una herramienta o técnica concreta.',
          pt: 'Filtre as guias por nível (Básico, Core, Avançado) ou digite para encontrar uma ferramenta ou técnica específica.'
        }
      },
      {
        selector: '#guides-root .area:first-of-type',
        title: { es: 'Guías por área', pt: 'Guias por área' },
        body: {
          es: 'Cada guía práctica incluye código copiable, advertencias y referencias verificadas.',
          pt: 'Cada guia prática inclui código copiável, avisos e referências verificadas.'
        }
      },
      {
        selector: '#referentes',
        title: { es: 'Referentes', pt: 'Referências' },
        body: {
          es: 'Modelos por laboratorio y proyectos regionales como LatamGPT, con sus papers y model cards.',
          pt: 'Modelos por laboratório e projetos regionais como o LatamGPT, com seus papers e model cards.'
        }
      },
      {
        selector: '.nav',
        title: { es: 'Navegación y lectura', pt: 'Navegação e leitura' },
        body: {
          es: 'Desde aquí vas a la ruta, el roadmap y los referentes. Y en el encabezado tienes los botones para escuchar la página.',
          pt: 'Daqui você vai para a rota, o roadmap e as referências. E no cabeçalho estão os botões para ouvir a página.'
        }
      }
    ],
    roadmap: [
      {
        selector: '.intro',
        title: { es: 'Ruta de aprendizaje', pt: 'Rota de aprendizagem' },
        body: {
          es: 'Más de 300 temas enlazados a papers de arXiv: el mapa completo de ingeniería de LLMs, con foco en español y portugués.',
          pt: 'Mais de 300 temas ligados a papers do arXiv: o mapa completo de engenharia de LLMs, com foco em espanhol e português.'
        }
      },
      {
        selector: '.mode-toggle',
        title: { es: 'Tres vistas', pt: 'Três visualizações' },
        body: {
          es: 'Cambia entre la Ruta recomendada, el Roadmap completo y la vista de Referentes (laboratorios y proyectos regionales).',
          pt: 'Alterne entre a Rota recomendada, o Roadmap completo e a visualização de Referências (laboratórios e projetos regionais).'
        }
      },
      {
        selector: '#search',
        title: { es: 'Búsqueda', pt: 'Busca' },
        body: {
          es: 'Busca un tema o un paper en todo el roadmap. La búsqueda siempre opera sobre el roadmap completo.',
          pt: 'Busque um tema ou um paper em todo o roadmap. A busca sempre opera sobre o roadmap completo.'
        }
      },
      {
        selector: '#filters',
        title: { es: 'Filtros por nivel', pt: 'Filtros por nível' },
        body: {
          es: 'Filtra por Básico, Core, Avanzado, SOTA 2026 o LatamGPT cuando estés en el roadmap completo.',
          pt: 'Filtre por Básico, Core, Avançado, SOTA 2026 ou LatamGPT quando estiver no roadmap completo.'
        }
      },
      {
        selector: '#route-view .route-stage, #full-view .section, #labs-view .lab-group',
        title: { es: 'Contenido de la vista', pt: 'Conteúdo da visualização' },
        body: {
          es: 'Despliega las secciones y abre cada tarjeta para ver la idea principal, los papers y los recursos para practicar.',
          pt: 'Expanda as seções e abra cada cartão para ver a ideia principal, os papers e os recursos para praticar.'
        }
      },
      {
        selector: '.tts-nav',
        title: { es: 'Escucha el contenido', pt: 'Ouça o conteúdo' },
        body: {
          es: 'Los controles del encabezado leen la vista actual en voz alta, con voces en español y portugués. En sus ajustes también encontrarás la Guía rápida en PDF.',
          pt: 'Os controles do cabeçalho leem a visualização atual em voz alta, com vozes em espanhol e português. Nos ajustes você também encontra o Guia rápida em PDF.'
        }
      }
    ],
    guide: [
      {
        selector: '.guide-header',
        title: { es: 'Guía práctica', pt: 'Guia prática' },
        body: {
          es: 'Cada guía muestra su categoría, nivel y para qué sirve antes de entrar en el código.',
          pt: 'Cada guia mostra sua categoria, nível e para que serve antes de entrar no código.'
        }
      },
      {
        selector: '.guide-section',
        title: { es: 'Secciones de la guía', pt: 'Seções da guia' },
        body: {
          es: 'Los bloques combinan explicación, código y advertencias. Puedes hacer clic en cualquier párrafo para escucharlo desde ese punto.',
          pt: 'Os blocos combinam explicação, código e avisos. Você pode clicar em qualquer parágrafo para ouvi-lo a partir dali.'
        }
      },
      {
        selector: '.code-block',
        title: { es: 'Código copiable', pt: 'Código copiável' },
        body: {
          es: 'Pulsa Copiar para llevar el ejemplo a tu entorno. El código no se lee en voz alta para no interrumpir la explicación.',
          pt: 'Clique em Copiar para levar o exemplo ao seu ambiente. O código não é lido em voz alta para não interromper a explicação.'
        }
      },
      {
        selector: '.sources',
        title: { es: 'Referencias', pt: 'Referências' },
        body: {
          es: 'Papers y recursos verificados para profundizar en el tema.',
          pt: 'Papers e recursos verificados para se aprofundar no tema.'
        }
      },
      {
        selector: '.tts-nav',
        title: { es: 'Controles de lectura', pt: 'Controles de leitura' },
        body: {
          es: 'Escucha la guía, elige voz y velocidad, o cambia el idioma de la interfaz. El botón “Guía rápida (PDF)” descarga el resumen del sitio.',
          pt: 'Ouça a guia, escolha voz e velocidade ou mude o idioma da interface. O botão “Guia rápida (PDF)” baixa o resumo do site.'
        }
      }
    ]
  },

  nodes: {
    start: {
      label: { es: '¿Por dónde empiezo?', pt: 'Por onde começo?' },
      answers: {
        es: {
          simple: 'Empieza por la ruta de 7 etapas: es el orden recomendado de fundamentos a deployment.',
          normal: 'La ruta de 7 etapas te da el orden; las guías prácticas te dan código para cada etapa, y el roadmap completo agrega temas y papers si quieres profundizar.',
          deep: 'Empieza en la Ruta recomendada del roadmap, avanza etapa por etapa y practica con la guía de cada una. Cuando quieras el mapa completo, explora el Roadmap por áreas y niveles (Básico, Core, Avanzado, SOTA 2026 y LatamGPT) y revisa los papers de cada tema.'
        },
        pt: {
          simple: 'Comece pela rota de 7 etapas: é a ordem recomendada dos fundamentos até o deployment.',
          normal: 'A rota de 7 etapas dá a ordem; as guias práticas dão código para cada etapa, e o roadmap completo acrescenta temas e papers para se aprofundar.',
          deep: 'Comece na Rota recomendada do roadmap, avance etapa por etapa e pratique com a guia de cada uma. Quando quiser o mapa completo, explore o Roadmap por áreas e níveis (Básico, Core, Avançado, SOTA 2026 e LatamGPT) e revise os papers de cada tema.'
        }
      },
      children: ['ruta', 'guias', 'roadmap'],
      links: [
        { label: { es: 'Abrir la ruta recomendada', pt: 'Abrir a rota recomendada' }, href: 'latamgpt-roadmap.html#ruta' }
      ]
    },
    ruta: {
      label: { es: 'Ruta de 7 etapas', pt: 'Rota de 7 etapas' },
      answers: {
        es: {
          simple: 'Son siete etapas: Fundamentos, Transformer, Datos, Pretraining, Post-training, Evaluación y seguridad, y Deployment.',
          normal: 'Cada etapa tiene una explicación breve, temas mínimos con sus papers y al menos una guía práctica para aplicar lo aprendido.',
          deep: 'La ruta ordena el pipeline completo de un LLM en siete etapas. Cada bloque de la Ruta recomendada referencia tarjetas del roadmap con idea principal, descripción, papers y recursos; además enlaza guías internas para practicar cada etapa.'
        },
        pt: {
          simple: 'São sete etapas: Fundamentos, Transformer, Dados, Pretraining, Post-training, Avaliação e segurança, e Deployment.',
          normal: 'Cada etapa tem uma explicação breve, temas mínimos com seus papers e pelo menos uma guia prática para aplicar o aprendizado.',
          deep: 'A rota organiza o pipeline completo de um LLM em sete etapas. Cada bloco da Rota recomendada referencia cartões do roadmap com ideia principal, descrição, papers e recursos; além disso, liga guias internas para praticar cada etapa.'
        }
      },
      children: ['guias', 'roadmap'],
      links: [
        { label: { es: 'Ver las 7 etapas', pt: 'Ver as 7 etapas' }, href: 'latamgpt-roadmap.html#ruta' }
      ]
    },
    guias: {
      label: { es: 'Guías prácticas', pt: 'Guias práticas' },
      answers: {
        es: {
          simple: 'Hay 44 guías con código copiable y referencias, agrupadas por área: infraestructura, datos, pretraining, post-training, seguridad, evaluación, inferencia, aplicaciones e interpretabilidad.',
          normal: 'En el hub puedes buscar y filtrar las guías por nivel (Básico, Core, Avanzado). Cada guía incluye contexto, fragmentos de código listos para copiar y una sección final de referencias.',
          deep: 'Las guías están escritas para practicar: explican la idea, muestran comandos o código ejecutable y citan papers y documentación verificada. Si estás construyendo un modelo en español o portugués, fíjate en las guías de datos, evaluación es/pt, tokenización y scaling laws.'
        },
        pt: {
          simple: 'São 44 guias com código copiável e referências, agrupadas por área: infraestrutura, dados, pretraining, post-training, segurança, avaliação, inferência, aplicações e interpretabilidade.',
          normal: 'No hub você pode buscar e filtrar as guias por nível (Básico, Core, Avançado). Cada guia inclui contexto, trechos de código prontos para copiar e uma seção final de referências.',
          deep: 'As guias foram escritas para praticar: explicam a ideia, mostram comandos ou código executável e citam papers e documentação verificada. Se você está construindo um modelo em espanhol ou português, veja as guias de dados, avaliação es/pt, tokenização e scaling laws.'
        }
      },
      children: ['tts', 'pdf', 'contribuir'],
      links: [
        { label: { es: 'Explorar todas las guías', pt: 'Explorar todas as guias' }, href: '#guias' }
      ]
    },
    roadmap: {
      label: { es: 'Roadmap completo y referentes', pt: 'Roadmap completo e referências' },
      answers: {
        es: {
          simple: 'El roadmap reúne más de 300 temas con 900+ papers de arXiv y la vista de Referentes agrupa modelos por laboratorio y proyectos regionales.',
          normal: 'Puedes buscar por tema o paper y filtrar por nivel: Básico, Core, Avanzado, SOTA 2026 y LatamGPT. Cada tarjeta muestra una idea principal y se puede desplegar para ver más detalle.',
          deep: 'La vista de Referentes se divide en laboratorios (OpenAI, Google DeepMind, Anthropic y más) y proyectos regionales (Latam-GPT, Sabiá, Salamandra, EuroLLM y otros). Es útil para ubicar quién publica qué y conectar cada tema del roadmap con modelos reales.'
        },
        pt: {
          simple: 'O roadmap reúne mais de 300 temas com 900+ papers do arXiv e a visualização de Referências agrupa modelos por laboratório e projetos regionais.',
          normal: 'Você pode buscar por tema ou paper e filtrar por nível: Básico, Core, Avançado, SOTA 2026 e LatamGPT. Cada cartão mostra uma ideia principal e pode ser expandido para ver mais detalhes.',
          deep: 'A visualização de Referências se divide em laboratórios (OpenAI, Google DeepMind, Anthropic e outros) e projetos regionais (Latam-GPT, Sabiá, Salamandra, EuroLLM e outros). É útil para localizar quem publica o quê e conectar cada tema do roadmap com modelos reais.'
        }
      },
      children: ['ruta', 'guias'],
      links: [
        { label: { es: 'Abrir el roadmap completo', pt: 'Abrir o roadmap completo' }, href: 'latamgpt-roadmap.html#completo' },
        { label: { es: 'Ver referentes', pt: 'Ver referências' }, href: 'latamgpt-roadmap.html#referentes' }
      ]
    },
    tts: {
      label: { es: '¿Cómo escucho el contenido?', pt: 'Como ouço o conteúdo?' },
      answers: {
        es: {
          simple: 'Pulsa el botón de reproducir en el encabezado y la página se lee en voz alta con la voz del navegador.',
          normal: 'También puedes hacer clic en cualquier párrafo para empezar desde ahí. En el engranaje del encabezado eliges voz, velocidad e idioma de la interfaz.',
          deep: 'La lectura usa la Web Speech API del navegador, así que no descarga audio: las voces disponibles dependen de tu sistema. Se omiten bloques de código, tablas y navegación. El avance se resalta por frase y se desplaza al bloque que se está leyendo.'
        },
        pt: {
          simple: 'Pressione o botão de reproduzir no cabeçalho e a página será lida em voz alta com a voz do navegador.',
          normal: 'Você também pode clicar em qualquer parágrafo para começar a partir dali. Na engrenagem do cabeçalho escolhe voz, velocidade e idioma da interface.',
          deep: 'A leitura usa a Web Speech API do navegador, então não baixa áudio: as vozes disponíveis dependem do seu sistema. Blocos de código, tabelas e navegação são omitidos. O avanço é destacado por frase e a página rola até o bloco que está sendo lido.'
        }
      },
      children: ['pdf', 'guias'],
      links: []
    },
    pdf: {
      label: { es: 'Guía rápida en PDF', pt: 'Guia rápida em PDF' },
      answers: {
        es: {
          simple: 'La Guía rápida en PDF resume el sitio en 8 páginas: qué hay, la ruta de 7 etapas, cómo usar el roadmap y las guías, lectura en voz alta, agente Índice y cómo contribuir.',
          normal: 'Puedes descargarla desde el enlace de abajo, desde el botón “Guía rápida (PDF)” en los ajustes de lectura del encabezado o desde este mismo agente. Está disponible en español y portugués.',
          deep: 'La guía se regenera automáticamente en GitHub Actions: toma capturas del sitio actual con Playwright y compila el PDF con Chromium para que no quede desactualizada. Los archivos viven en downloads/latamgpt-quickstart-v1.0-es.pdf y downloads/latamgpt-quickstart-v1.0-pt.pdf.'
        },
        pt: {
          simple: 'O Guia rápida em PDF resume o site em 8 páginas: o que há, a rota de 7 etapas, como usar o roadmap e as guias, leitura em voz alta, agente Índice e como contribuir.',
          normal: 'Você pode baixá-lo pelo link abaixo, pelo botão “Guia rápida (PDF)” nos ajustes de leitura do cabeçalho ou por este mesmo agente. Está disponível em espanhol e português.',
          deep: 'O guia é regenerado automaticamente no GitHub Actions: captura o site atual com Playwright e compila o PDF com Chromium para não ficar desatualizado. Os arquivos ficam em downloads/latamgpt-quickstart-v1.0-es.pdf e downloads/latamgpt-quickstart-v1.0-pt.pdf.'
        }
      },
      children: ['tts', 'guias'],
      links: [
        { label: { es: 'Descargar Guía rápida (PDF)', pt: 'Baixar Guia rápida (PDF)' }, href: 'downloads/latamgpt-quickstart-v1.0-{lang}.pdf' }
      ]
    },
    contribuir: {
      label: { es: '¿Cómo contribuyo?', pt: 'Como contribuo?' },
      answers: {
        es: {
          simple: 'El sitio es HTML estático sin build: crea una rama, haz commits con Conventional Commits y abre un PR.',
          normal: 'Para una guía nueva copia una existente (incluye los estilos y scripts compartidos) y agrégala en index.html con su nivel. Para un tema nuevo agrega un ítem al array SECTIONS del roadmap.',
          deep: 'También puedes añadir referentes al array LABS o Actualizar la ruta recomendada en ROUTE. Los contadores del sitio se calculan solos. El repositorio está en GitHub y las contribuciones con foco en español y portugués son bienvenidas.'
        },
        pt: {
          simple: 'O site é HTML estático sem build: crie uma branch, faça commits com Conventional Commits e abra um PR.',
          normal: 'Para uma guia nova, copie uma existente (incluindo os estilos e scripts compartilhados) e adicione em index.html com seu nível. Para um tema novo, adicione um item ao array SECTIONS do roadmap.',
          deep: 'Você também pode adicionar referências ao array LABS ou atualizar a rota recomendada em ROUTE. Os contadores do site são calculados sozinhos. O repositório está no GitHub e contribuições com foco em espanhol e português são bem-vindas.'
        }
      },
      children: ['guias'],
      links: [
        { label: { es: 'Repositorio en GitHub', pt: 'Repositório no GitHub' }, href: 'https://github.com/GonzaloFuentes1/llm-learning-route' }
      ]
    }
  }
};
