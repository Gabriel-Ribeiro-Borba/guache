/* Base de dados da plataforma. Cada número tem ano e fonte em FONTES.
   rec = levantamento recente publicado (só os assuntos do topo de cada matéria)
   old = levantamento 2011–2021 (lista completa, rótulos do Estratégia)  */
const FONTES = {
  f27:{n:'Fuvest 2027: notas de corte da 1ª fase',u:'https://www.fuvest.br/wp-content/uploads/fuvest2027-notas-de-corte.pdf',o:1},
  f26:{n:'Fuvest 2026: notas de corte da 1ª fase',u:'https://www.fearp.usp.br/images/grd/fuvest_2026_notas_de_corte.pdf',o:1},
  f25:{n:'Fuvest 2025: notas de corte da 1ª fase',u:'https://fuvest.br/wp-content/uploads/fuvest_2025_notas_de_corte.pdf',o:1},
  ff26:{n:'Fuvest 2026: pontos finais mínimos, 1ª chamada',u:'https://www.fuvest.br/wp-content/uploads/fuvest2026-chamada-1-notas-minimas.pdf',o:1},
  ff25:{n:'Fuvest 2025: pontos finais mínimos, 1ª chamada',u:'https://www.fuvest.br/wp-content/uploads/fuvest2025_notas_minimas_classificacao_aprovado_chamada_1.pdf',o:1},
  fguia:{n:'Fuvest 2027: guia de provas',u:'https://www.fuvest.br/wp-content/uploads/fuvest2027-guia-provas.pdf',o:1},
  f28e:{n:'Fuvest 2028: estrutura da 2ª fase',u:'https://www.fuvest.br/wp-content/uploads/fuvest2028-fase2-estrutura-da-prova.pdf',o:1},
  f28t:{n:'Fuvest 2028: tipo de prova por curso',u:'https://www.fuvest.br/wp-content/uploads/fuvest2028-fase2-tipos-prova.pdf',o:1},
  fq27:{n:'SPES: questões da Fuvest 2027 por matéria',u:'https://spesedu.com.br/public/o-que-caiu-na-fuvest-2027'},
  flei:{n:'CNN Brasil: leituras da Fuvest 2026 a 2028',u:'https://www.cnnbrasil.com.br/educacao/fuvest-leituras-obrigatorias-2026-2028-so-tem-autoras-mulheres/'},
  fatp:{n:'Aprova Total: incidência na Fuvest, 2012 a 2026',u:'https://aprovatotal.com.br/o-que-mais-cai-na-fuvest/'},
  fest:{n:'Estratégia: incidência na Fuvest, 2011 a 2021',u:'https://vestibulares.estrategia.com/portal/enem-e-vestibulares/vestibulares/assuntos-que-mais-caem-na-fuvest-usp-primeira-fase/'},
  eusp:{n:'Enem-USP 2026: pontos finais mínimos, 1ª chamada',u:'https://www.fuvest.br/wp-content/uploads/enem_usp_2026_notas_minimas_classificacao_aprovado_chamada_1.pdf',o:1},
  u5:{n:'Revista Quero: cortes da Unicamp 2023 a 2027 (dados da Comvest)',u:'https://querobolsa.com.br/revista/nota-de-corte-unicamp-notas-cursos-ultimos-5-anos'},
  u27:{n:'SPES: tabela da Comvest 2027 por modalidade',u:'https://www.spesedu.com.br/nota-de-corte-unicamp-2027'},
  ufmt:{n:'Aprova Total: formato da Unicamp 2027',u:'https://aprovatotal.com.br/unicamp-2027/'},
  upeso:{n:'SPES: pesos da nota final da Unicamp',u:'https://www.spesedu.com.br/unicamp'},
  ulei:{n:'CNN Brasil: obras da Unicamp 2028',u:'https://www.cnnbrasil.com.br/educacao/unicamp-divulga-obras-obrigatorias-para-os-proximos-vestibulares/'},
  uatp:{n:'Aprova Total: incidência na Unicamp, 2016 a 2026',u:'https://aprovatotal.com.br/assuntos-cobrados-unicamp/'},
  uest:{n:'Estratégia: incidência na Unicamp, 2011 a 2021',u:'https://vestibulares.estrategia.com/portal/vestibulares/assuntos-que-mais-caem-na-unicamp-primeira-fase/'},
  s27:{n:'VestibulandoWeb: cortes da Unesp 2027 (dados da Vunesp)',u:'https://www.vestibulandoweb.com.br/vestibular/notas-de-corte-unesp-2027-primeira-fase/'},
  s26:{n:'SPES: cortes da Unesp 2026 (documento da Unesp)',u:'https://www.spesedu.com.br/nota-de-corte-unesp-2027'},
  sfmt:{n:'Aprova Total: formato e cálculo da Unesp 2027',u:'https://aprovatotal.com.br/vestibular-unesp/'},
  satp:{n:'Aprova Total: incidência na Unesp, 2016 a 2026',u:'https://aprovatotal.com.br/o-que-mais-cai-na-unesp/'},
  sest:{n:'Estratégia: incidência na Unesp, 2011 a 2021',u:'https://vestibulares.estrategia.com/portal/vestibulares/assuntos-que-mais-caem-na-unesp-vestibular/'},
  eatp:{n:'Aprova Total: incidência no Enem, 2016 a 2025',u:'https://aprovatotal.com.br/assuntos-mais-cobrados-no-enem/'},
  eest:{n:'Estratégia: incidência no Enem, 1998 a 2020',u:'https://vestibulares.estrategia.com/portal/enem-e-vestibulares/enem/assuntos-que-mais-caem-no-enem/'},
  etri:{n:'SPES: acertos e nota no Enem 2025 (microdados do Inep)',u:'https://www.spesedu.com.br/calculadora-tri-enem?origem=ranking'},
  ufrj:{n:'SPES: Sisu 2026 na UFRJ (lista oficial de classificados)',u:'https://www.spesedu.com.br/notas-de-corte-ufrj-2026'},
  ufmg:{n:'SPES: Sisu 2026 na UFMG (tabela oficial)',u:'https://www.spesedu.com.br/notas-de-corte-ufmg-2026'},
  ufscar:{n:'O Tempo: Sisu 2026 na UFSCar',u:'https://www.otempo.com.br/educacao/estudantes/nota-de-corte/ufscar'},
  unifesp:{n:'O Tempo: Sisu 2026 na Unifesp (relatório do MEC)',u:'https://www.otempo.com.br/educacao/estudantes/nota-de-corte/unifesp'},
  medsisu:{n:'Aprova Total: Medicina no Sisu 2026 (relatório do MEC)',u:'https://aprovatotal.com.br/nota-de-corte-sisu-medicina/'},
  pcut:{n:'Estratégia: cortes da UFPR 2020',u:'https://vestibulares.estrategia.com/portal/enem-e-vestibulares/vestibulares/ufpr-notas-de-corte/'},
  pfmt:{n:'SPES: novo formato da UFPR 2027',u:'https://www.spesedu.com.br/ufpr'},
  patp:{n:'Aprova Total: incidência na UFPR',u:'https://aprovatotal.com.br/assuntos-cobrados-ufpr-primeira-fase/'},
  gatp:{n:'Aprova Total: incidência na UFRGS',u:'https://aprovatotal.com.br/provas-ufrgs/'},
  uq27:{n:'SPES: questões da Unicamp 2027',u:'https://spesedu.com.br/o-que-caiu-na-unicamp-2027'},
  sq27:{n:'SPES: questões da Unesp 2027',u:'https://spesedu.com.br/prova-unesp-2027'},
  pq27:{n:'SPES: questões da UFPR 2027',u:'https://spesedu.com.br/o-que-caiu-na-ufpr-2027'},
  gq27:{n:'SPES: questões da UFRGS 2027',u:'https://www.spesedu.com.br/o-que-caiu-na-ufrgs-2027'},
  dbx:{n:'BLUEX (Fuvest e Unicamp)',u:'https://huggingface.co/datasets/portuguese-benchmark-datasets/BLUEX'},
  dban:{n:'Banco de provas com imagens, por questão',u:'https://huggingface.co/datasets/bsvaz/banco-de-questoes'},
  dnog:{n:'No Gabarito: Enem 2026',u:'https://nogabarito.com.br/provas/enem-2026'},
  dobj:{n:'Curso Objetivo: provas de 2026 e 2027',u:'https://www.curso-objetivo.br/vestibular/resolucao-comentada/unesp/2027/1fase/UNESP2027_1fase_prova.pdf'},
  temE:{n:'Quero Bolsa: temas do Enem de 1998 a 2026',u:'https://querobolsa.com.br/revista/temas-redacao-enem-todos-os-anos-1998-2026'},
  temF:{n:'Blog do Vestibular: temas da Fuvest',u:'https://www.blogdovestibular.com/vestibular/temas-redacao-fuvest-2015-2026.html'},
  dbx2:{n:'BLUEX-v2 (2ª fase)',u:'https://huggingface.co/datasets/Tropic-AI/BLUEX-v2'},
  duns:{n:'Unesp, por lubashima',u:'https://huggingface.co/datasets/lubashima/UNESP-University_Entrance_Exam-PTBR'},
  denm:{n:'Maritaca: Enem 2022 a 2024',u:'https://huggingface.co/datasets/maritaca-ai/enem'},
  de25:{n:'Enem 2025, por rlimazzz',u:'https://huggingface.co/datasets/rlimazzz/enem-2025-d1-multimodal'},
  dgai:{n:'GAIA: Enem 2021',u:'https://huggingface.co/datasets/CEIA-GAIA-EDU/gaia-edu-enem'},
  datl:{n:'Atlas Enem, com microdados do Inep',u:'https://huggingface.co/datasets/jpjunho/atlas-enem'}
};

/* Matérias e assuntos. Os tópicos dentro de cada assunto são o conteúdo programático usual do ensino médio, sem porcentagem própria. */
const DISC = {
mat:{n:'Matemática',t:{
  basica:['Matemática básica','Operações, potências e raízes|Razão, proporção e regra de três|Porcentagem|Juros simples e compostos|Escalas e unidades de medida|Equações do 1º e 2º grau|Inequações'],
  funcoes:['Funções','Domínio, imagem e gráficos|Função afim|Função quadrática|Função modular|Função exponencial|Logaritmos|Composta e inversa'],
  explog:['Exponencial e logaritmo','Equações exponenciais|Propriedades dos logaritmos|Função logarítmica|Crescimento e decaimento'],
  geoplana:['Geometria plana','Ângulos e triângulos|Semelhança e Tales|Relações métricas|Quadriláteros e polígonos|Círculo e circunferência|Áreas'],
  geoespacial:['Geometria espacial','Prismas e cubos|Pirâmides|Cilindros e cones|Esferas|Troncos e sólidos semelhantes|Projeções e planificações'],
  trig:['Trigonometria','Triângulo retângulo|Lei dos senos e dos cossenos|Ciclo trigonométrico|Funções trigonométricas|Identidades e soma de arcos|Equações trigonométricas'],
  geoanal:['Geometria analítica','Ponto e distância|Equações da reta|Posições e ângulos entre retas|Circunferência|Cônicas'],
  prob:['Probabilidade','Espaço amostral|União e interseção|Probabilidade condicional|Eventos independentes|Distribuição binomial'],
  combin:['Análise combinatória','Princípio da contagem|Permutações|Arranjos e combinações|Binômio de Newton'],
  estat:['Estatística','Leitura de gráficos e tabelas|Média, moda e mediana|Desvio padrão e variância|Quartis e distribuição'],
  progr:['Sequências e progressões','Sequências e padrões|PA|PG finita e infinita|Problemas com PA e PG'],
  matriz:['Matrizes e sistemas lineares','Operações com matrizes|Determinantes|Escalonamento|Discussão de sistemas'],
  polin:['Polinômios e complexos','Operações e divisão|Teorema do resto|Raízes e Girard|Forma algébrica dos complexos|Forma trigonométrica'],
  conj:['Conjuntos e lógica','Operações com conjuntos|Diagramas de Venn|Conjuntos numéricos|Raciocínio lógico']}},
fis:{n:'Física',t:{
  cinem:['Cinemática','MRU e MRUV|Gráficos do movimento|Vetores|Lançamentos|Movimento circular'],
  dinam:['Dinâmica','Leis de Newton|Atrito|Plano inclinado|Polias e elevadores|Força centrípeta'],
  trab:['Trabalho e energia','Trabalho de uma força|Energia cinética e potencial|Conservação da energia|Potência e rendimento'],
  impulso:['Impulso e quantidade de movimento','Impulso|Conservação da quantidade de movimento|Colisões|Centro de massa'],
  hidro:['Estática e hidrostática','Equilíbrio de corpos|Torque|Pressão e Stevin|Pascal|Empuxo'],
  gravit:['Gravitação e astronomia','Leis de Kepler|Gravitação universal|Órbitas e satélites|Fases da Lua e estações'],
  termo:['Termologia','Escalas e dilatação|Calorimetria|Mudanças de estado|Propagação do calor|Gases|Leis da termodinâmica'],
  optica:['Óptica','Reflexão e espelhos|Refração|Lentes|Instrumentos ópticos|Olho humano'],
  onda:['Ondulatória','Características das ondas|Fenômenos ondulatórios|Acústica|Efeito Doppler|MHS|Cordas e tubos'],
  estatica:['Eletrostática','Carga e eletrização|Força de Coulomb|Campo elétrico|Potencial elétrico|Capacitores'],
  eletrod:['Eletrodinâmica','Corrente e leis de Ohm|Associação de resistores|Potência e consumo|Geradores e receptores|Circuitos e medidores'],
  magnet:['Magnetismo','Campo magnético|Força magnética|Indução e Lenz|Transformadores'],
  moderna:['Física moderna','Efeito fotoelétrico|Modelo de Bohr|Relatividade|Radioatividade e fissão'],
  dimens:['Grandezas e análise dimensional','Sistema Internacional|Notação científica|Análise dimensional|Ordem de grandeza']}},
qui:{n:'Química',t:{
  atomos:['Átomos e tabela periódica','Modelos atômicos|Número atômico, massa e isótopos|Distribuição eletrônica|Propriedades periódicas'],
  ligac:['Moléculas e propriedades','Ligações químicas|Geometria molecular|Polaridade|Forças intermoleculares|Solubilidade'],
  materia:['Estudo da matéria','Substâncias e misturas|Estados físicos|Densidade|Fenômenos físicos e químicos'],
  separ:['Separação de misturas','Filtração e decantação|Destilação|Tratamento de água|Outros métodos'],
  inorg:['Funções inorgânicas','Ácidos|Bases|Sais|Óxidos|Reações inorgânicas'],
  esteq:['Estequiometria','Mol e massa molar|Balanceamento|Leis ponderais|Pureza e rendimento|Reagente limitante'],
  gases:['Gases','Transformações gasosas|Equação de Clapeyron|Misturas gasosas|Volume molar'],
  soluc:['Soluções','Concentração|Molaridade|Diluição e mistura|Titulação|Propriedades coligativas'],
  termoq:['Termoquímica','Reações endo e exotérmicas|Entalpia de formação|Lei de Hess|Energia de ligação'],
  cinet:['Cinética química','Velocidade média|Fatores que alteram a velocidade|Catalisadores|Lei da velocidade'],
  equil:['Equilíbrio químico','Constantes Kc e Kp|Deslocamento de Le Chatelier|pH e pOH|Hidrólise|Solução tampão|Kps'],
  eletroq:['Eletroquímica','Número de oxidação|Pilhas|Potenciais|Eletrólise|Corrosão'],
  radio:['Radioatividade','Emissões alfa, beta e gama|Meia-vida|Fissão e fusão|Aplicações'],
  funorg:['Funções orgânicas','Cadeias carbônicas|Hidrocarbonetos|Funções oxigenadas|Funções nitrogenadas|Nomenclatura'],
  proporg:['Propriedades dos compostos orgânicos','Isomeria plana|Isomeria espacial|Ponto de ebulição e solubilidade|Acidez e basicidade'],
  reacorg:['Reações orgânicas','Substituição|Adição|Eliminação|Oxidação|Esterificação e saponificação|Polimerização'],
  ambi:['Química ambiental','Chuva ácida|Efeito estufa e ozônio|Poluição da água|Combustíveis e energia|Lixo e reciclagem'],
  bioq:['Bioquímica','Carboidratos|Lipídios|Proteínas|Polímeros naturais']}},
bio:{n:'Biologia',t:{
  ecol:['Ecologia','Cadeias e teias|Ciclos biogeoquímicos|Relações ecológicas|Sucessão ecológica|Populações|Biomas|Impactos ambientais'],
  micro:['Microbiologia e doenças','Vírus|Bactérias|Protozoários|Fungos|Verminoses|Vacinas e soros'],
  genet:['Genética','Leis de Mendel|Grupos sanguíneos|Herança ligada ao sexo|Interação gênica|Heredogramas|DNA, RNA e síntese proteica'],
  biotec:['Biotecnologia','Transgênicos|Clonagem|Células-tronco|PCR e testes de DNA|Terapia gênica'],
  botan:['Botânica','Grupos vegetais|Tecidos e órgãos|Transporte de seiva|Hormônios vegetais|Reprodução das plantas'],
  zoo:['Zoologia','Poríferos a anelídeos|Artrópodes|Moluscos e equinodermos|Peixes e anfíbios|Répteis, aves e mamíferos'],
  fisio:['Fisiologia humana','Digestão|Respiração|Circulação|Excreção|Sistema nervoso|Sistema endócrino|Sistema imune'],
  cito:['Citologia','Membrana e transporte|Organelas|Núcleo|Mitose e meiose|Ciclo celular'],
  bioquim:['Bioquímica celular','Água e sais|Carboidratos e lipídios|Proteínas e enzimas|Vitaminas|Ácidos nucleicos'],
  bioen:['Bioenergética','Fotossíntese|Respiração celular|Fermentação|Quimiossíntese'],
  evol:['Evolução','Lamarck e Darwin|Teoria sintética|Especiação|Evidências evolutivas|Evolução humana'],
  histol:['Histologia','Tecido epitelial|Tecido conjuntivo|Tecido muscular|Tecido nervoso'],
  embrio:['Reprodução e embriologia','Gametogênese|Ciclo menstrual e métodos contraceptivos|Fases do desenvolvimento|Anexos embrionários'],
  taxo:['Classificação dos seres vivos','Regras de nomenclatura|Reinos e domínios|Cladogramas']}},
his:{n:'História',t:{
  antiga:['Idade Antiga','Mesopotâmia e Egito|Grécia|Roma|Religiões antigas'],
  media:['Idade Média','Feudalismo|Igreja e cultura medieval|Bizantinos e islâmicos|Crise do século XIV'],
  moderna:['Idade Moderna','Renascimento|Reforma e Contrarreforma|Expansão marítima|Absolutismo e mercantilismo|Iluminismo|Revoluções inglesas'],
  contemp:['Idade Contemporânea','Revolução Francesa|Era Napoleônica|Revolução Industrial|Ideologias do século XIX|Imperialismo|Unificações'],
  sec20:['Século XX','Primeira Guerra|Revolução Russa|Crise de 1929|Fascismos|Segunda Guerra|Guerra Fria|Descolonização'],
  guerras:['Guerras do século XX','Primeira Guerra|Segunda Guerra|Guerra da Coreia e do Vietnã|Conflitos no Oriente Médio'],
  colonia:['Brasil Colônia','Povos originários e conquista|Açúcar|Escravidão e resistência|Mineração|Revoltas coloniais|Família real'],
  imperio:['Brasil Monárquico','Independência|Primeiro Reinado|Regências|Segundo Reinado|Café e imigração|Abolição'],
  velha:['República Velha','Proclamação|Coronelismo|Canudos e Contestado|Movimento operário|Tenentismo e 1922'],
  vargas:['Era Vargas e populismo','Revolução de 1930|Estado Novo|Leis trabalhistas|JK|Jânio e Jango'],
  ditad:['Ditadura militar','Golpe de 1964|Atos institucionais|Milagre econômico|Resistência e cultura|Abertura'],
  presente:['Tempo presente','Constituição de 1988|Nova República|Mundo pós-Guerra Fria|Movimentos sociais atuais'],
  america:['História da América','Maias, astecas e incas|Colonização espanhola e inglesa|Independências|Revoluções latino-americanas'],
  africa:['História da África','Reinos africanos|Tráfico atlântico|Partilha da África|Independências e apartheid'],
  indig:['História indígena','Povos antes de 1500|Resistência e aldeamentos|Direitos indígenas']}},
geo:{n:'Geografia',t:{
  clima:['Clima','Elementos e fatores|Massas de ar|Climas do Brasil|Climogramas|Mudanças climáticas'],
  demog:['População','Transição demográfica|Pirâmides etárias|Migrações|Indicadores sociais'],
  ambien:['Questões ambientais','Desmatamento|Poluição|Conferências e acordos|Unidades de conservação|Desastres e riscos'],
  agro:['Espaço agrário','Estrutura fundiária|Agronegócio e agricultura familiar|Revolução verde|Conflitos no campo'],
  urbano:['Espaço urbano','Urbanização brasileira|Rede e hierarquia urbana|Segregação e moradia|Mobilidade|Problemas ambientais urbanos'],
  geopol:['Geopolítica','Ordem mundial|Blocos econômicos|Conflitos atuais|Organismos internacionais|Fronteiras e território'],
  relevo:['Geologia, relevo e solos','Estrutura da Terra|Tectônica|Agentes do relevo|Relevo brasileiro|Solos e erosão|Recursos minerais'],
  biomas:['Domínios morfoclimáticos e biomas','Amazônia|Cerrado|Caatinga|Mata Atlântica|Pampa e Pantanal|Biomas mundiais'],
  transp:['Transportes, comércio e serviços','Modais de transporte|Logística|Comércio exterior|Setor de serviços'],
  energia:['Fontes de energia','Matriz brasileira|Petróleo e gás|Hidrelétricas|Fontes renováveis'],
  mundo:['Regiões do mundo','Oriente Médio|África|Ásia|Europa e países da ex-URSS|América Latina|Estados Unidos e Canadá'],
  brasil:['Espaço brasileiro','Formação do território|Divisões regionais|Desigualdades regionais|Políticas territoriais'],
  hidro:['Hidrografia','Bacias brasileiras|Ciclo da água|Aquíferos|Usos e conflitos|Oceanos'],
  carto:['Cartografia','Coordenadas e fusos|Escala|Projeções|Curvas de nível|Leitura de mapas|Geoprocessamento'],
  indust:['Industrialização','Revoluções industriais|Modelos produtivos|Indústria no Brasil|Desconcentração industrial'],
  global:['Globalização','Fluxos e redes|Empresas transnacionais|Divisão internacional do trabalho|Tecnologia e trabalho']}},
soc:{n:'Sociologia',t:{
  teoria:['Teoria sociológica','Durkheim|Weber|Marx|Fato social, ação social e classe'],
  cultura:['Cultura e sociedade','Cultura e identidade|Etnocentrismo e relativismo|Indústria cultural|Socialização'],
  movsoc:['Movimentos sociais','Direitos humanos|Movimento negro|Feminismo|Movimentos do campo e da cidade'],
  trabalho:['Trabalho e estratificação','Classes e desigualdade|Fordismo e toyotismo|Precarização|Mobilidade social'],
  estado:['Estado e cidadania','Formas de poder|Direitos civis, políticos e sociais|Democracia|Constituição'],
  politsoc:['Sociologia política','Partidos e representação|Poder e dominação|Regimes políticos'],
  brasoc:['Sociologia brasileira','Gilberto Freyre|Sérgio Buarque|Florestan Fernandes|Relações raciais'],
  contsoc:['Sociologia contemporânea','Bauman|Bourdieu|Foucault|Redes e tecnologia|Violência'],
  introsoc:['Introdução às ciências sociais','Surgimento da sociologia|Antropologia|Métodos de pesquisa']}},
fil:{n:'Filosofia',t:{
  fantiga:['Filosofia antiga','Pré-socráticos|Sócrates e sofistas|Platão|Aristóteles|Helenismo'],
  fmed:['Filosofia medieval','Patrística e Santo Agostinho|Escolástica e Tomás de Aquino|Fé e razão'],
  fmod:['Filosofia moderna','Racionalismo de Descartes|Empirismo|Kant|Contratualistas'],
  fcont:['Filosofia contemporânea','Hegel e Marx|Nietzsche|Existencialismo|Bioética e tecnologia'],
  areas:['Áreas da filosofia','Epistemologia|Metafísica|Estética|Lógica'],
  mal:['Ética e justiça','Virtude|Dever|Utilitarismo|O problema do mal|Teorias da justiça'],
  fpol:['Filosofia política','Maquiavel|Hobbes, Locke e Rousseau|Montesquieu|Hannah Arendt'],
  critica:['Psicanálise e teoria crítica','Freud|Escola de Frankfurt|Indústria cultural|Foucault']}},
por:{n:'Português',t:{
  interp:['Interpretação de texto','Ideia central|Inferência|Intencionalidade|Comparação de textos|Humor e ironia'],
  generos:['Gêneros textuais','Notícia e reportagem|Crônica e conto|Charge e tirinha|Publicidade|Artigo de opinião|Gêneros digitais'],
  contexto:['Texto e contexto','Coesão e coerência|Referenciação|Intertextualidade|Pressupostos e subentendidos'],
  gramint:['Gramática aplicada ao texto','Efeitos de sentido|Pontuação|Tempos e modos verbais|Pronomes no texto'],
  varia:['Variação linguística','Norma culta e coloquial|Variação regional e social|Preconceito linguístico|Oralidade e escrita'],
  funling:['Funções da linguagem','Referencial e emotiva|Apelativa|Fática e metalinguística|Poética'],
  figuras:['Figuras de linguagem','Metáfora e comparação|Metonímia|Antítese e paradoxo|Ironia e hipérbole|Figuras sonoras'],
  estrat:['Estratégias de interpretação','Leitura do enunciado|Pistas contextuais|Eliminação de alternativas'],
  sintaxe:['Análise sintática','Sujeito e predicado|Complementos|Adjuntos|Vozes verbais'],
  oracoes:['Orações','Coordenadas|Subordinadas substantivas|Subordinadas adjetivas|Subordinadas adverbiais'],
  conjunc:['Conjunções','Valor semântico|Coordenativas|Subordinativas|Conectivos no texto'],
  concord:['Concordância e regência','Concordância verbal|Concordância nominal|Regência|Crase'],
  classes:['Classes e formação de palavras','Substantivo e adjetivo|Verbo|Pronome|Advérbio e preposição|Derivação e composição'],
  semant:['Semântica','Sinônimos e antônimos|Polissemia e ambiguidade|Campo semântico']}},
lit:{n:'Literatura',t:{
  escolas:['Escolas literárias até o século XIX','Quinhentismo e Barroco|Arcadismo|Romantismo|Realismo e Naturalismo|Parnasianismo e Simbolismo'],
  modern:['Modernismo','Pré-Modernismo e Semana de 22|1ª fase|2ª fase: poesia|2ª fase: romance de 30|3ª fase'],
  litcont:['Literatura contemporânea','Poesia concreta e marginal|Conto e crônica|Autoria negra e feminina|Romance atual'],
  introlit:['Teoria literária','Gêneros literários|Narrador e foco narrativo|Versificação|Leitura de poema'],
  artlit:['Literatura e artes','Vanguardas europeias|Diálogo entre pintura e texto|Canção popular'],
  poesia:['Poesia','Eu lírico|Forma e ritmo|Imagens poéticas'],
  litport:['Literatura portuguesa','Trovadorismo e Camões|Eça de Queirós|Fernando Pessoa|Saramago'],
  litafr:['Literaturas africanas','Moçambique|Angola|Cabo Verde']}},
ing:{n:'Inglês',t:{
  ingint:['Leitura e interpretação','Ideia principal|Inferência|Letras, charges e notícias|Textos científicos'],
  ingvoc:['Vocabulário','Cognatos e falsos cognatos|Phrasal verbs|Sentido pelo contexto'],
  inggram:['Gramática','Tempos verbais|Pronomes|Conectivos|Condicionais|Modais']}},
esp:{n:'Espanhol',t:{
  espint:['Leitura e interpretação','Ideia principal|Inferência|Cultura hispânica'],
  espvoc:['Vocabulário','Falsos cognatos|Expressões|Sentido pelo contexto'],
  espgram:['Gramática','Verbos|Pronomes|Artigos e conjunções']}},
art:{n:'Artes',t:{
  abras:['Arte brasileira','Arte indígena e africana|Barroco mineiro|Modernismo|Arte popular'],
  patrim:['Patrimônio e museu','Patrimônio material|Patrimônio imaterial|Memória'],
  acont:['Arte contemporânea','Performance e instalação|Arte urbana|Arte conceitual'],
  aconc:['Conceitos básicos','Elementos visuais|Função social da arte'],
  amus:['Música','Gêneros brasileiros|Música e sociedade'],
  acena:['Teatro e dança','Teatro moderno|Danças populares|Corpo e expressão'],
  vang:['Vanguardas e movimentos','Cubismo e Futurismo|Dadá e Surrealismo|Expressionismo e Impressionismo|Pop Art']}}
};

/* rótulo do levantamento antigo -> assuntos do catálogo (rótulos amplos se dividem por igual) */
const G='varia funling figuras sintaxe oracoes conjunc concord classes semant gramint';
const MAPA={
mat:{'Funções':'funcoes','Geometria plana':'geoplana','Aritmética':'basica','Probabilidade':'prob','Geometria espacial':'geoespacial','Geometria analítica':'geoanal','Sistemas lineares':'matriz','Progressões':'progr','Equações':'basica','Conjuntos':'conj','Trigonometria':'trig','Estatística':'estat','Médias':'estat','Análise combinatória':'combin','Matemática financeira':'basica','Círculo e circunferência':'geoplana','Associação de arcos':'trig','Funções trigonométricas':'trig','Polinômios':'polin','Números complexos':'polin','Inequações':'basica','Arcos e ângulos':'trig','Matrizes':'matriz','Lógica':'conj','Ciclo trigonométrico':'trig','Binômio de Newton':'combin','Sistemas de numeração':'basica'},
bio:{'Citologia':'cito bioen','Ecologia':'ecol','Fisiologia humana':'fisio','Biologia animal':'zoo','Genética':'genet','Biologia vegetal':'botan','Bioquímica das células':'bioquim','Evolução':'evol','Doenças humanas':'micro','Biotecnologia':'biotec','Classificação biológica':'taxo','Reprodução':'embrio','Embriologia':'embrio','Vírus':'micro','Fungos':'micro','Bactérias':'micro','Protozoários e algas':'micro','Histologia animal':'histol'},
fis:{'Mecânica':'dinam trab impulso hidro gravit','Eletricidade':'estatica eletrod','Termologia':'termo','Óptica geométrica':'optica','Ondulatória':'onda','Física moderna':'moderna','Cinemática':'cinem','Introdução à física':'dimens','Eletromagnetismo':'magnet','Astronomia':'gravit'},
qui:{'Química geral':'atomos ligac materia separ inorg esteq gases','Físico-química':'soluc termoq cinet equil eletroq radio','Orgânica':'funorg proporg reacorg','Bioquímica':'bioq','Química ambiental':'ambi'},
geo:{'Infraestrutura':'transp energia','Urbanização':'urbano','Meio ambiente':'ambien','Geologia e relevo':'relevo','População':'demog','Globalização':'global','Clima':'clima','Agrária':'agro','Geografia regional':'brasil','Biomas':'biomas','Cartografia':'carto','Geopolítica':'geopol','Hidrografia':'hidro','Geografia dos continentes':'mundo','Industrialização':'indust'},
his:{'História geral':'antiga media moderna contemp sec20','História do Brasil':'colonia imperio velha vargas ditad presente','História da América':'america','História da África':'africa','História indígena':'indig'},
por:{'Gramática':G,'Interpretação de texto':'interp','Gêneros textuais':'generos'},
lit:{'Literatura brasileira':'escolas modern litcont','Teoria literária':'introlit','Literatura portuguesa':'litport','Literaturas africanas':'litafr'},
ing:{'Interpretação de textos':'ingint','Vocabulário':'ingvoc','Gramática':'inggram','Verbos':'inggram'},
esp:{'Interpretação':'espint','Vocabulário':'espvoc','Gramática':'espgram'},
soc:{'Ciência política':'politsoc estado','Cultura':'cultura','Temas contemporâneos':'contsoc','Direitos e conflitos sociais':'movsoc','Sociologia no Brasil':'brasoc','Introdução às ciências sociais':'introsoc','Sociologia contemporânea':'contsoc','Sociologia clássica':'teoria','Sociologia do trabalho':'trabalho','Estratificação social':'trabalho'},
fil:{'Política':'fpol','Ética':'mal','Filosofia moderna':'fmod','Filosofia grega':'fantiga','Introdução à filosofia':'areas','Metafísica':'areas','Estética':'areas','Lógica':'areas','Filosofia contemporânea':'fcont','Filosofia medieval':'fmed'},
art:{'Arte brasileira':'abras','Patrimônio e museu':'patrim','Arte contemporânea':'acont','Conceitos básicos':'aconc','Música':'amus','Teatro':'acena','Dança':'acena','Cubismo':'vang','Futurismo':'vang','Dadá':'vang','Surrealismo':'vang','Pop Art':'vang','Expressionismo':'vang','Neoclassicismo':'vang','Impressionismo':'vang','Renascimento':'vang','Gótico':'vang','Pré-História':'aconc'}
};

const EX = {
fuvest:{n:'Fuvest',quem:'USP',N:80,site:'https://www.fuvest.br',data:'2027-10-31',srcRec:'fatp',yRec:'2012 a 2026',srcOld:'fest',yOld:'2011 a 2021',
  mods:{AC:'Ampla concorrência',EP:'Escola pública',PPI:'Escola pública, grupo PPI'},
  q:{bio:10,geo:9,his:9,qui:9,fis:8,lit:7,ing:6,mat:6,por:5,soc:4,art:3,fil:1},qNota:'Contagem da prova de 2027 feita pela SPES. Houve ainda 2 questões interdisciplinares e 1 de Educação Física. A Fuvest não fixa a divisão.',srcQ:'fq27',
  rec:{bio:{ecol:24.8,micro:10.2,genet:9.6,botan:8.3,zoo:7},qui:{atomos:10.9,equil:10.1,reacorg:9.3,ligac:9.3,esteq:7.8},fis:{termo:13.1,eletrod:12.5,trab:11.9,cinem:10.6,onda:7.5},mat:{basica:18.9,funcoes:11.9,geoespacial:10.5,trig:9.8,geoplana:7.7},his:{moderna:14.3,sec20:10.1,colonia:10.1,antiga:10.1},geo:{clima:11.8,demog:8.4,ambien:8.4,agro:7.6,urbano:7.6},soc:{teoria:32.4,cultura:20.6,movsoc:17.6,trabalho:11.8,estado:5.9,politsoc:5.9},fil:{fmed:28.6,fmod:21.4,fcont:21.4,fantiga:14.3},por:{generos:25.3,interp:25.3,contexto:13.3,sintaxe:6,oracoes:6},lit:{modern:34.2,escolas:23.7,litcont:19.3,introlit:14.9,artlit:5.3},ing:{ingint:81.1,ingvoc:16.2,inggram:2.7}},
  old:{mat:{'Funções':16.92,'Geometria plana':15.38,'Aritmética':8.46,'Probabilidade':7.69,'Geometria espacial':6.15,'Geometria analítica':6.15,'Sistemas lineares':4.62,'Progressões':3.85,'Equações':3.85,'Conjuntos':3.85,'Trigonometria':3.85,'Estatística':3.08,'Análise combinatória':2.31,'Matemática financeira':2.31,'Círculo e circunferência':2.31,'Associação de arcos':2.31,'Funções trigonométricas':1.54,'Polinômios':1.54,'Inequações':.77,'Arcos e ângulos':.77,'Matrizes':.77},
   bio:{'Citologia':18.97,'Ecologia':16.38,'Fisiologia humana':13.79,'Biologia animal':12.07,'Genética':9.48,'Biologia vegetal':7.76,'Bioquímica das células':3.45,'Evolução':3.45,'Doenças humanas':2.59,'Biotecnologia':1.72,'Classificação biológica':1.72,'Reprodução':1.72,'Vírus':1.72,'Fungos':1.72},
   fis:{'Mecânica':32.8,'Eletricidade':16,'Termologia':12.8,'Óptica geométrica':11.2,'Ondulatória':8,'Física moderna':6.4,'Cinemática':5.6,'Introdução à física':4,'Eletromagnetismo':2.4},
   qui:{'Química geral':42.98,'Físico-química':33.88,'Orgânica':20.66,'Bioquímica':1.65,'Química ambiental':.83},
   geo:{'Infraestrutura':8.73,'Urbanização':8.73,'Meio ambiente':8.73,'Geologia e relevo':7.94,'População':7.94,'Globalização':7.14,'Clima':7.14,'Agrária':7.14,'Geografia regional':6.35,'Biomas':6.35,'Cartografia':5.56,'Geopolítica':5.56,'Hidrografia':4.76,'Geografia dos continentes':3.17,'Industrialização':2.38},
   his:{'História geral':43.48,'História do Brasil':38.26,'História da América':5.22,'História da África':2.61,'História indígena':.87},
   por:{'Gramática':80.23,'Interpretação de texto':16.28},lit:{'Literatura brasileira':53.77,'Teoria literária':41.51,'Literatura portuguesa':3.77,'Literaturas africanas':.94},ing:{'Interpretação de textos':88.52,'Vocabulário':8.2}},
  fmt:['1ª fase em um dia, até 5 horas: 80 questões de múltipla escolha, 1 ponto cada. Até 2026 eram 90.','Passam para a 2ª fase cerca de 4 candidatos por vaga em cada modalidade. O mínimo é 30% da prova (24 acertos).','2ª fase em dois dias, 100 pontos cada. No 1º dia, a redação valeu 50 pontos em 2027.','Nota final: média simples entre 1ª fase, 1º dia e 2º dia, em escala de 1.000.'],
  muda:'A 2ª fase muda na Fuvest 2028: 8 questões de Linguagens e redação no 1º dia, e 10 questões no 2º dia, em 6 tipos de prova conforme o curso. A pontuação do novo formato não foi encontrada, então as contas daqui usam a regra de 2027.',
  red:{max:50,txt:'Na edição 2027 a redação valeu 50 pontos, metade do 1º dia da 2ª fase. Avalia tema e coletânea (peso 3), tipo e gênero (peso 2), coesão e coerência (peso 3) e norma-padrão (peso 2). Para 2028 a prova traz uma coletânea e duas propostas; você escolhe uma.'},
  livros:['Conselhos à minha filha, Nísia Floresta','Nebulosas, Narcisa Amália','Memórias de Martha, Julia Lopes de Almeida','João Miguel, Rachel de Queiroz','A paixão segundo G. H., Clarice Lispector','Geografia, Sophia de Mello Breyner Andresen','Balada de amor ao vento, Paulina Chiziane','Canção para ninar menino grande, Conceição Evaristo','A visão das plantas, Djaimilia Pereira de Almeida'],
  fontes:['fguia','f28e','f28t','fq27','f27','f26','f25','ff26','ff25','fatp','fest','flei']},
unicamp:{n:'Unicamp',quem:'Unicamp',N:72,site:'https://www.comvest.unicamp.br',data:'2027-10-17',srcRec:'uatp',yRec:'2016 a 2026',srcOld:'uest',yOld:'2011 a 2021',
  mods:{AC:'Não cotista, sem bônus',P60:'Não cotista, escola pública (PAAIS +60)',C0:'Cotista (pretos e pardos), sem bônus',C60:'Cotista, escola pública (PAAIS +60)'},
  q:{mat:12,por:6,lit:6,his:7,geo:7,fis:7,qui:7,bio:7,ing:7,fil:3,soc:3},qNota:'Divisão divulgada para 2027. Português e Literatura somam 12; a separação em 6 e 6 é nossa.',srcQ:'ufmt',
  rec:{bio:{ecol:21.3,evol:11.5,zoo:10.4,micro:9.8,genet:9.8},qui:{ambi:12.9,esteq:11.9,soluc:9.9,materia:9.9,gases:7.9},fis:{cinem:17.8,eletrod:14.7,termo:10.9,trab:10.1,optica:8.5,dinam:8.5},mat:{basica:11.4,funcoes:11.4,geoplana:10.8,trig:10.1,progr:8.9},his:{colonia:13.3,moderna:12.2,contemp:11.1,media:10,imperio:7.8},geo:{geopol:12.8,mundo:12.1,agro:8.1,urbano:6.7,brasil:6},soc:{movsoc:22.7,estado:22.7,cultura:15.9,teoria:11.4,brasoc:11.4},fil:{fantiga:40.9,fpol:18.2,fcont:13.6,fmod:9.1,mal:9.1},por:{generos:34.5,gramint:19.5,interp:14.9,figuras:5.7,estrat:5.7},lit:{escolas:34.1,introlit:23,modern:20.6,litcont:20.6,poesia:1.6},ing:{ingint:90.2,ingvoc:8,inggram:.9}},
  old:{mat:{'Funções':14.19,'Geometria plana':13.51,'Geometria analítica':7.43,'Equações':6.76,'Progressões':6.76,'Matrizes':6.08,'Geometria espacial':5.41,'Probabilidade':5.41,'Aritmética':5.41,'Polinômios':4.05,'Sistemas lineares':4.05,'Números complexos':4.05,'Análise combinatória':2.7,'Trigonometria':2.7,'Estatística':.68,'Conjuntos':.68,'Círculo e circunferência':.68,'Lógica':.68,'Matemática financeira':.68},
   bio:{'Biologia animal':15.09,'Biologia vegetal':15.09,'Ecologia':15.09,'Doenças humanas':11.32,'Evolução':9.43,'Citologia':8.49,'Genética':7.55,'Fisiologia humana':5.66,'Histologia animal':4.72,'Biotecnologia':2.83,'Vírus':.94,'Bioquímica das células':.94},
   fis:{'Mecânica':28.85,'Cinemática':18.27,'Termologia':11.54,'Eletricidade':10.58,'Óptica geométrica':7.69,'Ondulatória':5.77,'Introdução à física':2.88,'Astronomia':.96},
   geo:{'População':12.93,'Agrária':11.21,'Clima':10.34,'Urbanização':9.48,'Cartografia':8.62,'Biomas':8.62,'Globalização':6.9,'Geologia e relevo':6.03,'Infraestrutura':5.17,'Geopolítica':5.17,'Meio ambiente':3.45,'Hidrografia':2.59,'Geografia dos continentes':2.59,'Geografia regional':1.72,'Industrialização':.86},
   his:{'História geral':45.28,'História do Brasil':32.08,'História da América':5.66,'História indígena':1.89,'História da África':.94},
   por:{'Gramática':8.85,'Interpretação de texto':3.54},
   ing:{'Interpretação de textos':66.67,'Vocabulário':5.56,'Gramática':5.56},qui:{'Química geral':41.58,'Físico-química':37.62,'Química ambiental':7.92,'Orgânica':4.95,'Bioquímica':.99}},
  fmt:['1ª fase: 72 questões com 4 alternativas, 1 ponto cada.','2ª fase em dois dias. No 1º: redação, 6 questões de Português e Literatura e 4 interdisciplinares.','No 2º dia: 18 questões que variam conforme a área do curso (Biológicas, Exatas ou Humanas).','Nota final padronizada: 15% da 1ª fase, 20% da redação e 65% das questões da 2ª fase.'],
  muda:'O formato de 2028 não foi encontrado. O que aparece aqui é o de 2027.',
  red:{max:12,txt:'A redação vale 20% da nota final e tem nota bruta de até 12 pontos. São duas propostas de gêneros diferentes e você escolhe uma.'},
  livros:['Prosas seguidas de odes mínimas, José Paulo Paes','Vida e morte de M. J. Gonzaga de Sá, Lima Barreto','No seu pescoço, Chimamanda Ngozi Adichie','Memórias póstumas de Brás Cubas, Machado de Assis','14 canções escolhidas, Paulo César Pinheiro','Os funerais da Mamãe Grande, Gabriel García Márquez','O direito à literatura, Antonio Candido','O quinze, Rachel de Queiroz','Quarenta dias, Maria Valéria Rezende'],
  fontes:['u27','u5','ufmt','upeso','uatp','uest','ulei']},
unesp:{n:'Unesp',quem:'Unesp',N:90,site:'https://vestibular.unesp.br',data:'2027-11-21',srcRec:'satp',yRec:'2016 a 2026',srcOld:'sest',yOld:'2011 a 2021',
  mods:{AC:'Sistema Universal',EP:'Reserva para escola pública'},
  q:{por:12,lit:6,ing:9,art:3,his:11,geo:11,fil:4,soc:4,bio:8,qui:8,fis:7,mat:7},qEst:1,qNota:'A Vunesp define 30 questões por área: Linguagens, Humanas e Natureza com Matemática. A divisão por matéria é estimativa nossa.',srcQ:'sfmt',
  rec:{bio:{fisio:11.4,ecol:10.8,botan:10.8,genet:10.3,evol:7.6},qui:{ligac:10.3,soluc:8.1,equil:8.1,esteq:7.4,termoq:7.4},fis:{cinem:18.2,eletrod:14.7,optica:12.9,termo:10,onda:8.2},mat:{basica:22.1,funcoes:15.3,geoplana:15.3,prob:9.9,geoespacial:9.9,trig:8.4},his:{colonia:14.9,moderna:13.2,contemp:12,imperio:8.3,sec20:7.9},geo:{geopol:11.7,urbano:9.2,demog:7.7,mundo:7.1,carto:7.1},soc:{movsoc:24.1,cultura:18.5,politsoc:14.8,estado:11.1,introsoc:7.4},fil:{areas:26.4,fantiga:20.8,fmod:20.8,fpol:10},por:{interp:18.1,gramint:14.1,figuras:12.5,generos:11.3,conjunc:10.9},lit:{escolas:41.7,introlit:28.7,modern:23.3,litcont:4.9},ing:{ingint:73.1,ingvoc:12.2,inggram:13.7}},
  old:{mat:{'Aritmética':15.33,'Geometria plana':12,'Funções':11.33,'Geometria espacial':6,'Equações':5.33,'Progressões':4.67,'Probabilidade':4.67,'Polinômios':4.67,'Sistemas lineares':2.67,'Inequações':2.67,'Trigonometria':2.67,'Análise combinatória':2.67,'Matrizes':2,'Geometria analítica':2,'Círculo e circunferência':1.33,'Ciclo trigonométrico':.67,'Arcos e ângulos':.67,'Lógica':.67,'Matemática financeira':.67,'Funções trigonométricas':.67},
   bio:{'Ecologia':14.37,'Citologia':13.77,'Fisiologia humana':11.98,'Biologia vegetal':11.38,'Doenças humanas':7.78,'Evolução':7.19,'Biologia animal':6.59,'Genética':5.99,'Bioquímica das células':2.99,'Biotecnologia':1.2,'Vírus':1.2,'Reprodução':1.2,'Embriologia':1.2,'Fungos':.6,'Classificação biológica':.6},
   fis:{'Mecânica':31.79,'Eletricidade':13.91,'Óptica geométrica':12.58,'Cinemática':12.58,'Termologia':7.95,'Ondulatória':7.28,'Eletromagnetismo':4.64,'Física moderna':1.32,'Introdução à física':.66},
   qui:{'Química geral':40.51,'Físico-química':32.91,'Orgânica':13.92,'Química ambiental':1.9,'Bioquímica':.63},
   his:{'História geral':39.22,'História do Brasil':29.74,'História da América':6.47,'História indígena':1.29,'História da África':1.29},
   geo:{'Globalização':12.94,'População':10.2,'Meio ambiente':9.8,'Geopolítica':9.02,'Clima':7.06,'Infraestrutura':6.67,'Urbanização':6.67,'Cartografia':5.88,'Geologia e relevo':5.49,'Biomas':5.49,'Geografia regional':4.71,'Hidrografia':4.31,'Agrária':3.92,'Geografia dos continentes':3.14,'Industrialização':1.96},
   fil:{'Estética':11.39,'Filosofia moderna':10.13,'Ética':7.59,'Filosofia contemporânea':5.06,'Política':5.06,'Introdução à filosofia':5.06,'Metafísica':3.8,'Filosofia grega':1.27},
   soc:{'Temas contemporâneos':22.22,'Cultura':22.22,'Sociologia no Brasil':13.89,'Ciência política':11.11,'Introdução às ciências sociais':8.33,'Sociologia contemporânea':8.33,'Sociologia clássica':5.56,'Direitos e conflitos sociais':2.78,'Sociologia do trabalho':2.78},
   por:{'Gramática':60.15,'Interpretação de texto':11.28},lit:{'Teoria literária':50.71,'Literatura brasileira':41.43,'Literatura portuguesa':7.14},ing:{'Interpretação de textos':50,'Gramática':15.24,'Vocabulário':13.33,'Verbos':5.24},
   art:{'Conceitos básicos':28.57,'Arte brasileira':14.29,'Patrimônio e museu':7.14,'Dadá':7.14,'Pop Art':7.14,'Renascimento':7.14,'Expressionismo':7.14,'Neoclassicismo':7.14,'Gótico':7.14}},
  fmt:['1ª fase: 90 questões, 30 de Linguagens, 30 de Humanas e 30 de Natureza e Matemática.','2ª fase em dois dias: 36 questões discursivas (até 72 pontos) e redação (até 28 pontos).','Nota final: média entre a 1ª fase (de 0 a 100) e a 2ª fase.','O Enem pode ajudar na nota da 1ª fase quando for maior.'],
  muda:'O formato de 2028 não foi encontrado. O que aparece aqui é o de 2027. Cortes iguais ou próximos de 18 acertos (20% da prova) indicam vaga pouco disputada na 1ª fase. Na reserva para escola pública, a fonte de 2027 traz o corte do grupo com PPI, e a de 2026 traz um corte único.',
  red:{max:28,txt:'A redação vale até 28 dos 100 pontos da 2ª fase. É um texto dissertativo.'},
  livros:[],fontes:['s27','s26','sfmt','satp','sest']},
enem:{n:'Enem',quem:'Sisu e USP',N:180,site:'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos',data:'2027-11-07',srcRec:'eatp',yRec:'2016 a 2025',srcOld:'eest',yOld:'1998 a 2020',tri:1,
  mods:{AC:'Ampla concorrência',LI_EP:'Escola pública, qualquer renda',LI_PPI:'Escola pública, PPI, qualquer renda',LB_EP:'Escola pública, baixa renda',LB_PPI:'Escola pública, PPI, baixa renda'},
  q:{mat:45,por:27,lit:8,art:5,ing:5,his:13,geo:16,soc:10,fil:6,bio:15,qui:15,fis:15},qEst:1,qNota:'O Inep define 45 questões por área e 5 de língua estrangeira. A divisão por matéria dentro das áreas é estimativa nossa.',srcQ:'eatp',
  rec:{mat:{basica:37.3,estat:11.2,geoespacial:11.2,funcoes:10.2,geoplana:7.7},fis:{eletrod:21.1,termo:16,onda:13.7,cinem:11.4,optica:9.1},qui:{ligac:8.6,esteq:7.9,proporg:6.6,separ:6.6,inorg:6.6,eletroq:6.6},bio:{ecol:26,zoo:8.3,fisio:7.7,botan:7.1,bioen:7.1,micro:6.5},his:{colonia:11.8,vargas:10.3,media:10.3,presente:9.6,moderna:9.6,velha:7.4},geo:{agro:12.4,urbano:11.8,geopol:11.2,relevo:6.5,biomas:4.7,clima:4.7,transp:4.7},fil:{fantiga:28.1,fmod:18.8,areas:14.1,mal:12.5,fpol:6.3,critica:6.3},soc:{cultura:19,movsoc:18.1,estado:15.2,brasoc:13.3,contsoc:10.5},por:{generos:44.1,interp:22.1,varia:10.7,contexto:7,funling:5.9},lit:{litcont:30.8,artlit:21.2,modern:19.9},ing:{ingint:93.6,ingvoc:6.4},esp:{espgram:90,espvoc:10}},
  old:{por:{'Gramática':58.79,'Interpretação de texto':15.65,'Gêneros textuais':.23},lit:{'Teoria literária':48.08,'Literatura brasileira':46.54,'Literatura portuguesa':2.31,'Literaturas africanas':.38},ing:{'Interpretação de textos':80.95,'Vocabulário':10.88},esp:{'Interpretação':73.28,'Gramática':2.29},
   his:{'História do Brasil':49.79,'História geral':30.46,'História da América':4.2,'História da África':.84},
   geo:{'População':15.48,'Agrária':13.47,'Meio ambiente':13.16,'Globalização':9.29,'Infraestrutura':8.98,'Geopolítica':6.19,'Urbanização':6.04,'Industrialização':4.95,'Geologia e relevo':4.33,'Cartografia':4.02,'Clima':3.87,'Hidrografia':2.79,'Geografia dos continentes':2.63,'Geografia regional':2.01,'Biomas':1.55},
   soc:{'Ciência política':21.8,'Cultura':18.48,'Temas contemporâneos':17.06,'Direitos e conflitos sociais':10.9,'Sociologia no Brasil':6.16,'Introdução às ciências sociais':4.27,'Sociologia contemporânea':3.79,'Sociologia clássica':3.32,'Sociologia do trabalho':2.84,'Estratificação social':.95},
   fil:{'Política':24.84,'Ética':24.84,'Filosofia moderna':12.74,'Filosofia grega':10.83,'Introdução à filosofia':6.37,'Metafísica':4.46,'Estética':2.55,'Filosofia contemporânea':1.91,'Filosofia medieval':1.27,'Lógica':.64},
   art:{'Arte brasileira':17.16,'Patrimônio e museu':16.42,'Arte contemporânea':14.18,'Conceitos básicos':10.45,'Música':8.21,'Teatro':6.72,'Cubismo':6.72,'Dança':4.48,'Futurismo':2.24,'Dadá':2.24,'Pré-História':2.24,'Surrealismo':1.49,'Neoclassicismo':.75,'Expressionismo':.75,'Pop Art':.75,'Impressionismo':.75},
   bio:{'Ecologia':37.42,'Citologia':9.32,'Fisiologia humana':8.54,'Evolução':7.45,'Doenças humanas':5.59,'Biotecnologia':5.43,'Bioquímica das células':3.73,'Biologia vegetal':3.57,'Genética':3.57,'Biologia animal':2.8,'Histologia animal':1.24,'Bactérias':.93,'Reprodução':.93,'Classificação biológica':.62,'Vírus':.62,'Embriologia':.47,'Protozoários e algas':.16},
   fis:{'Mecânica':26.13,'Eletricidade':19.44,'Ondulatória':14.69,'Termologia':13.17,'Cinemática':8.42,'Óptica geométrica':6.05,'Introdução à física':3.02,'Eletromagnetismo':2.81,'Física moderna':1.73,'Astronomia':.22},
   qui:{'Química geral':32.91,'Físico-química':30.19,'Orgânica':16.77,'Química ambiental':14.68,'Bioquímica':1.89},
   mat:{'Aritmética':26.36,'Funções':10.11,'Geometria espacial':7.07,'Geometria plana':6.71,'Probabilidade':4.1,'Equações':3.39,'Progressões':2.47,'Estatística':2.47,'Análise combinatória':2.05,'Médias':2.05,'Círculo e circunferência':1.13,'Geometria analítica':.92,'Matemática financeira':.85,'Sistemas lineares':.71,'Funções trigonométricas':.64,'Inequações':.49,'Lógica':.49,'Trigonometria':.42,'Arcos e ângulos':.42,'Conjuntos':.28,'Matrizes':.21,'Sistemas de numeração':.07,'Polinômios':.07,'Binômio de Newton':.07}},
  fmt:['Dois domingos: 180 questões, 45 por área, e uma redação.','A nota usa a TRI: o valor de cada acerto depende da dificuldade e da coerência das respostas. Não existe conversão exata de acertos em nota.','O Sisu usa as notas para vagas em universidades públicas, com pesos que mudam por curso e universidade.','A USP também recebe pelo Enem, em processo próprio.'],
  muda:'O edital de 2027 ainda não saiu. As datas são projeção com base em 2026.',
  red:{max:1000,txt:'Vale de 0 a 1.000, em cinco competências de 200 pontos: norma-padrão, tema e repertório, argumentação, coesão e proposta de intervenção. É a parte da nota em que o seu treino mais controla o resultado.'},
  livros:[],fontes:['etri','eatp','eest','ufrj','ufmg','ufscar','unifesp','eusp','medsisu']},
ufpr:{n:'UFPR',quem:'UFPR',N:80,site:'https://servicos.nc.ufpr.br',data:'2027-10-31',srcRec:'patp',yRec:'edições recentes',mods:{AC:'Ampla concorrência'},
  q:{por:1,lit:1,mat:1,his:1,geo:1,fil:1,soc:1,bio:1,qui:1,fis:1,ing:1},semQ:1,qNota:'Na prova de 2027, pela contagem da SPES: 10 de Português, 8 de cada uma das matérias de Exatas, Natureza, História e Geografia, 7 de língua estrangeira e 5 de Literatura, Filosofia e Sociologia. O plano ainda trata todas com o mesmo peso.',srcQ:'pq27',
  rec:{bio:{ecol:19.2,evol:12.3,genet:11,botan:8.2,cito:6.8},qui:{funorg:11.8,ligac:11.8,inorg:8.6,reacorg:7.5,equil:7.5},fis:{termo:17.1,eletrod:15.7,dinam:10,dimens:10,cinem:7.1},mat:{basica:22.9,funcoes:12.5,geoplana:10.4,geoanal:8.3,prob:8.3},his:{contemp:14.6,antiga:11.2,sec20:10.1,media:10.1,moderna:9},geo:{mundo:15.6,geopol:11.5,demog:9.4,urbano:9.4,hidro:8.3},soc:{movsoc:24.5,teoria:16.3,brasoc:14.3,cultura:14.3},fil:{fpol:19.6,fcont:17.6,areas:17.6,fmod:17.6,mal:13.7},por:{generos:28,interp:23.6,conjunc:14.9,gramint:10.6,figuras:7.5},lit:{escolas:35.3,litcont:29.4,modern:25.5,introlit:9.8},ing:{ingint:81.7,inggram:16.7},esp:{espint:77.6,espvoc:12.1,espgram:5.2}},old:{},
  fmt:['Desde a edição 2027, fase única: 80 questões objetivas e 2 discursivas.','A pontuação de cada parte não foi encontrada.'],muda:'Os cortes públicos que encontramos são de 2020, quando a 1ª fase tinha 90 questões. Use como ordem de grandeza.',
  red:{max:0,txt:'O novo formato tem duas questões discursivas. A pontuação não foi encontrada.'},livros:[],fontes:['pcut','pfmt','patp']},
ufrgs:{n:'UFRGS',quem:'UFRGS',N:0,site:'https://www.ufrgs.br/coperse/',data:'2027-11-28',srcRec:'gatp',yRec:'edições recentes',mods:{AC:'Ampla concorrência'},
  q:{por:1,lit:1,mat:1,his:1,geo:1,bio:1,qui:1,fis:1,ing:1},semQ:1,qNota:'Na prova de 2027, pela contagem da SPES, cada uma das 9 matérias teve 15 questões. O plano trata todas com o mesmo peso.',srcQ:'gq27',
  rec:{bio:{ecol:16.1,bioquim:9.4,genet:8.7,cito:8.7,zoo:8.1,evol:8.1},qui:{ligac:11.4,equil:8.4,atomos:7.8,soluc:7.8,inorg:7.2,funorg:7.2},fis:{termo:13.9,dinam:10.3,moderna:9.8,onda:8.8,magnet:8.8},mat:{geoplana:18.3,geoespacial:12.8,basica:9.8,explog:7.3,progr:6.7,trig:6.7},his:{moderna:14,contemp:10.4,guerras:9.3,sec20:8.8,colonia:8.3},geo:{demog:12.2,ambien:10.1,urbano:10.1,clima:8.8,brasil:8.1},por:{interp:15.7,gramint:10.8,contexto:9,concord:9,conjunc:8.1,generos:7.6},lit:{litcont:37.1,escolas:24.2,modern:23.6,introlit:11.8,poesia:3.4},ing:{ingint:56.6,ingvoc:25.3,inggram:18.2},esp:{espvoc:34.9,espint:28.6,espgram:36.6}},old:{},
  fmt:['Não conferimos o formato da próxima edição em fonte oficial. Consulte a Coperse antes de se inscrever.'],muda:'Não encontramos notas de corte confiáveis. Aqui você tem os assuntos e define a própria meta.',
  red:{max:0,txt:'Consulte os critérios no site da Coperse.'},livros:[],fontes:['gatp']}
};

/* Acertos (0 a 45) -> nota mediana no Enem 2025 */
const TRI={
 ling:[314,318,324,333,341,352,363,377,393,411,428,443,457,470,482,492,502,511,520,528,535,543,549,556,563,569,576,582,588,594,601,607,614,620,628,635,643,652,661,671,683,697,714,731,757,795],
 hum:[326,330,335,343,358,367,377,388,400,414,428,444,460,476,491,506,519,531,542,553,562,571,579,587,595,603,611,619,627,634,642,650,659,668,677,686,697,708,719,732,747,763,781,803,830,856],
 nat:[324,327,335,346,353,364,376,389,404,420,436,454,472,489,505,519,534,547,560,572,583,594,605,615,624,634,643,653,662,671,680,689,699,708,718,728,738,749,760,773,787,808,828,859,859,859],
 mat:[315,318,327,336,347,358,371,385,401,420,440,464,489,514,539,561,582,601,618,634,649,662,675,688,700,711,723,734,745,757,768,780,792,804,817,830,844,858,874,892,910,930,949,968,980,980]};

/* 2ª fase da Fuvest 2028 por tipo e da Unicamp 2027 por área: questões por matéria */
const TIPO={1:{mat:10},2:{bio:4,fis:3,qui:3},3:{his:4,geo:4,fil:1,soc:1},4:{mat:5,bio:1.6,fis:1.7,qui:1.7},5:{mat:5,his:2,geo:2,fil:.5,soc:.5},6:{bio:1.6,fis:1.7,qui:1.7,his:2,geo:2,fil:.5,soc:.5}};
const TIPOTXT={1:'Matemática',2:'Biologia, Física e Química',3:'História, Geografia, Filosofia e Sociologia',4:'Matemática, Biologia, Física e Química',5:'Matemática, História, Geografia, Filosofia e Sociologia',6:'Biologia, Física, Química, História, Geografia, Filosofia e Sociologia'};
const AREAU={b:{bio:7,qui:5,mat:4,his:1,geo:1},e:{mat:6,qui:5,fis:5,his:1,geo:1},h:{his:6,geo:6,mat:4,fil:1,soc:1}};

/* Opções de curso */
const OP=[];
const F=(c,l,tipo,c27,c26,c25,f26,f25)=>OP.push({id:'fuvest:'+c+':'+l,ex:'fuvest',c,uni:'USP',l,tipo,cut:{2027:c27,2026:c26,2025:c25},fin:{2026:f26,2025:f25}});
{const M=[[68,61,51],[80,72,60],[79,71,60]],E=[[53,42,30],[61,49,29],[58,43,27]],D=[[56,47,38],[66,54,43],[63,50,38]],P=[[57,41,24],[69,47,27],[64,41,27]],ES=[[57,45,24],[66,50,29],[65,46,27]],MS=[[57,43,24],[67,49,27],[61,43,27]],C=[[52,44,34],[64,55,42],[63,52,40]],V=[[50,41,32],[59,50,38],[57,46,36]],O=[[46,34,24],[53,39,27],[50,37,27]],FA=[[50,41,28],[58,46,27],[54,42,27]],J=[[52,47,42],[62,56,47],[60,50,42]],PP=[[49,44,39],[59,52,47],[59,49,42]],R=[[56,48,38],[67,58,48],[66,55,45]],B=[[49,41,30],[57,49,34],[56,46,29]];
F('Medicina','São Paulo (FM)',2,...M,[850.65,791.67,682.5],[827.04,774.44,676.3]);
F('Medicina','Ribeirão Preto (FMRP)',2,...M,[841.39,783.43,670.51],[822.22,772.78,669.81]);
F('Medicina','Bauru',2,...M,[838.19,783.06,663.98],[818.7,766.3,663.7]);
F('Economia','FEA São Paulo, integral',5,...E,[748.61,654.95,544.81],[716.3,598.52,508.52]);
F('Economia','FEA São Paulo, noturno',5,...E,[729.17,643.47,564.95],[693.52,582.78,522.96]);
F('Economia','Ribeirão Preto (FEARP)',5,[47,34,24],[54,38,27],[51,34,27],[686.3,559.4,465.14],[636.3,483.33,398.52]);
F('Economia','Piracicaba (Esalq)',5,[46,33,26],[56,43,27],[51,32,27],[657.73,581.94,455.83],[605.56,510.37,413.7]);
F('Administração','FEA São Paulo, integral',5,...E,[714.95,598.52,506.2],[675.93,535.19,437.22]);
F('Administração','FEA São Paulo, noturno',5,...E,[702.5,617.78,524.4],[658.89,540.93,484.63]);
F('Direito','Largo São Francisco, matutino',3,...D,[755.56,642.78,550.14],[716.11,582.22,495.37]);
F('Direito','Largo São Francisco, noturno',3,...D,[731.34,621.94,546.81],[693.33,576.3,487.41]);
F('Direito','Ribeirão Preto (FDRP)',3,...D,[727.31,619.91,533.56],[688.15,568.89,485.93]);
F('Engenharia de Computação','Poli',4,...P,[811.48,688.98,519.63],[805.19,672.78,473.7]);
F('Engenharia de Computação','São Carlos (EESC/ICMC)',4,...ES,[790.79,682.27,558.29],[778.52,668.7,449.26]);
F('Engenharia de Produção','Poli',4,...P,[811.06,627.78,441.06],[781.48,540.19,381.48]);
F('Engenharia Mecânica','Poli',4,...P,[798.24,649.26,431.11],[774.81,545.93,400.19]);
F('Engenharia Mecânica','São Carlos (EESC)',4,...MS);
F('Engenharia Civil','Poli',4,...P,[776.53,549.12,387.22],[743.15,463.7,353.7]);
F('Engenharia Civil','São Carlos (EESC)',4,[51,39,27],[58,43,29],[55,40,27]);
F('Engenharia Elétrica','Poli',4,...P);
F('Engenharia Elétrica','São Carlos (EESC)',4,...ES);
F('Engenharia Química','Poli',4,...P);
F('Engenharia Aeronáutica','São Carlos (EESC)',4,[62,49,33],[75,63,39],[73,56,40],[811.02,760,532.96],[777.04,685.19,495]);
F('Ciência da Computação','São Paulo (IME)',1,...C,[808.24,731.67,628.56],[776.3,697.78,540.19]);
F('Ciência da Computação','São Carlos (ICMC)',1,...C,[781.34,693.89,530.05],[743.52,650.56,442.59]);
F('Psicologia','São Paulo (IP)',6,[59,51,44],[69,58,49],[66,56,48],[740.14,614.31,539.17],[717.96,618.15,525.74]);
F('Psicologia','Ribeirão Preto',6,[58,48,40],[67,57,48],[65,52,43],[723.1,622.69,554.07],[684.81,558.33,487.41]);
F('Arquitetura','São Paulo (FAU)',5,[53,44,34],[63,51,38],[61,49,38],[690.09,571.67,474.26],[695.74,569.63,463.7]);
F('Arquitetura','São Carlos (IAU)',5,[50,38,27],[60,48,30],[60,47,28],[671.53,536.2,440.93],[656.3,565,411.85]);
F('Relações Internacionais','São Paulo (IRI)',5,...R,[703.38,620.28,585.74],[717.04,618.15,552.22]);
F('Medicina Veterinária','São Paulo (FMVZ)',2,...V,[674.12,525.69,422.5],[675,506.85,409.81]);
F('Medicina Veterinária','Pirassununga (FZEA)',2,...V,[647.22,516.99,419.49],[643.33,509.44,381.48]);
F('Odontologia','São Paulo (FO), integral',2,...O,[671.48,516.67,369.86],[617.04,537.04,333.7]);
F('Odontologia','São Paulo (FO), noturno',2,...O,[638.06,502.92,379.91],[576.85,454.63,343.52]);
F('Farmácia','São Paulo (FCF), integral',2,...FA,[686.11,550.19,422.5],[706.48,502.41,399.26]);
F('Farmácia','São Paulo (FCF), noturno',2,...FA,[660.09,532.13,425.88],[639.81,498.15,390.74]);
F('Fisioterapia','São Paulo (FM)',2,[51,43,36],[59,47,40],[57,45,33],[671.2,520.56,443.19],[636.67,523.33,453.33]);
F('Enfermagem','São Paulo (EE)',6,[39,27,24],[47,35,27],[44,30,27],[590.56,493.1,427.18],[545,481.3,387.96]);
F('Nutrição','São Paulo (FSP)',6,[45,37,27],[55,46,35],[54,45,34]);
F('Jornalismo','São Paulo (ECA), matutino',3,...J,[675.6,654.68,542.41],[680.37,591.85,524.81]);
F('Jornalismo','São Paulo (ECA), noturno',3,...J,[656.62,610.74,547.96],[655.74,579.07,514.26]);
F('Publicidade e Propaganda','São Paulo (ECA), matutino',3,...PP,[664.26,611.99,549.95],[660.37,586.85,535.19]);
F('Publicidade e Propaganda','São Paulo (ECA), noturno',3,...PP,[642.87,583.52,541.16],[637.59,590,515.93]);
F('História','São Paulo (FFLCH)',3,[41,27,24],[49,31,27],[48,30,27]);
F('Letras','São Paulo (FFLCH)',3,[32,24,24],[37,27,27],[35,27,27]);
F('Ciências Biológicas','São Paulo (IB), integral',2,...B,[714.17,571.67,457.69],[667.22,513.33,365]);
F('Biomedicina','São Paulo (ICB)',2,[54,45,37],[62,52,45],[60,49,40],[723.98,595.32,519.58],[693.15,541.3,463.15]);
}
const U=(c,l,area,h,m)=>OP.push({id:'unicamp:'+c+':'+l,ex:'unicamp',c,uni:'Unicamp',l,area,cut:{2027:m||[h[0]],2026:[h[1]],2025:[h[2]],2024:[h[3]],2023:[h[4]]}});
U('Medicina','integral','b',[62,60,62,63,64],[62,56,57,51]);U('Economia','integral','h',[50,48,50,51,50],[50,46,43,36]);U('Economia','noturno','h',[48,46,46,48,46],[48,41,45,39]);
U('Arquitetura','noturno','e',[51,48,51,51,52],[51,46,45,38]);U('Ciência da Computação','noturno','e',[54,53,56,57,57],[54,48,49,42]);U('Engenharia de Computação','integral','e',[56,55,57,57,58],[56,50,45,39]);
U('Engenharia Civil','integral','e',[45,43,45,46,45],[45,39,36,30]);U('Engenharia Mecânica','integral','e',[52,47,47,46,46],[52,45,40,34]);U('Engenharia Elétrica','integral','e',[53,49,49,49,48],[53,46,41,35]);U('Engenharia de Produção','integral','e',[50,48,48,49,47],[50,44,33,28]);U('Engenharia Química','integral','e',[52,49,50,50,50],[52,46,42,35]);
U('Farmácia','integral','b',[48,45,47,48,48],[48,42,43,37]);U('Odontologia','integral','b',[45,40,42,45,44],[45,38,36,29]);U('Enfermagem','integral','b',[42,39,41,43,44],[42,36,39,33]);U('Nutrição','integral','b',[42,40,41,44,43]);
U('Administração','noturno','h',[40,33,35,35,35],[40,33,30,24]);U('História','integral','h',[42,43,45,47,47],[42,36,37,30]);U('Ciências Biológicas','integral','b',[48,46,47,50,49],[48,42,45,39]);
OP.push({id:'unicamp:Relações Internacionais:integral',ex:'unicamp',c:'Relações Internacionais',uni:'Unicamp',l:'integral (curso novo)',area:'h',cut:{2027:[46,40,44,37]}});
const S=(c,l,a27,a26)=>{const cut={};if(a27)cut[2027]=a27;if(a26)cut[2026]=a26;OP.push({id:'unesp:'+c+':'+l,ex:'unesp',c,uni:'Unesp',l,cut})};
S('Medicina','Botucatu',[77,56],[78,60]);S('Economia','Araraquara, integral',[51,20],[49,18]);S('Direito','Franca, matutino',[55,18],[56,19]);S('Direito','Franca, noturno',[51,24],[51,24]);S('Engenharia Aeronáutica','São João da Boa Vista',[60,19]);S('Engenharia Mecânica','Guaratinguetá',[53,19],[21,19]);S('Engenharia de Produção','Bauru',[50,19],[45,19]);S('Engenharia Química','Araraquara',null,[46,21]);
S('Ciência da Computação','Rio Claro',[50,30],[54,30]);S('Ciência da Computação','Bauru',null,[53,35]);S('Psicologia','Bauru, integral',[53,28],[58,34]);S('Psicologia','Assis',[50,18],[46,18]);S('Arquitetura','Bauru',null,[44,18]);S('Medicina Veterinária','Botucatu',null,[48,18]);S('Medicina Veterinária','Jaboticabal',null,[42,26]);S('Odontologia','São José dos Campos',null,[39,19]);S('Odontologia','Araraquara',null,[37,18]);S('Farmácia','Araraquara, integral',null,[48,19]);S('Jornalismo','Bauru, matutino',null,[40,20]);S('Biomedicina','Botucatu',null,[49,18]);S('Relações Internacionais','Franca, vespertino',null,[22,22]);
const E=(uni,src,c,l,v)=>OP.push({id:'enem:'+uni+':'+c+':'+l,ex:'enem',c,uni,l,src,cut:{2026:v}});
[['Medicina','Rio de Janeiro',[839.62,824.37,789.98,804.91,764.74]],['Direito','integral',[791.26,774.58,736.7,740.98,708.66]],['Economia','integral',[816.81,799.57,726.58,737.81,666.64]],['Psicologia','integral',[782.71,767.1,735.32,748.31,707.86]],['Odontologia','integral',[806.88,792.55,749.5,774.88,735.65]],['Jornalismo','integral',[772.26,752.94,724.4,732.63,690.63]],['Engenharia Civil','Rio de Janeiro',[777.62,748.1,684.17,704.89,630.59]],['Administração','Praia Vermelha',[763.15]],['Relações Internacionais','noturno',[770.64]],['Arquitetura','Rio de Janeiro',[764.24]],['Ciência da Computação','Rio de Janeiro',[769.23]],['Engenharia de Computação','Rio de Janeiro',[827.86]],['Engenharia Mecânica','Rio de Janeiro',[804.84]],['Engenharia Elétrica','Rio de Janeiro',[789.26]],['Engenharia Química','Rio de Janeiro',[809.21]],['Engenharia de Produção','Rio de Janeiro',[809.91]],['Farmácia','integral',[760.02]]].forEach(a=>E('UFRJ','ufrj',...a));
[['Medicina','integral',[818.5,808.46,764.12,781.44,744.1]],['Direito','matutino',[783.14,766.38,718.64,727.22,682.64]],['Direito','noturno',[771.8,755.98,708.86,719.12,678.88]],['Economia','matutino',[780.92,755.62,702.32,714.58,669.74]],['Administração','matutino',[746.56,727.68,664.18,684.24,627.12]],['Engenharia de Computação','vespertino',[791.02,780.68,713.74,734.48,682.78]],['Engenharia Mecânica','matutino',[781.34,767.36,689.54,715.88,649.46]],['Engenharia Elétrica','matutino',[771.22,759.54,705.94,715.74,655.96]],['Engenharia Química','matutino',[779.9,759.92,689.22,712.44,634.14]],['Engenharia de Produção','matutino',[762.12,732.8,677.48,707.78,632.26]],['Engenharia Civil','matutino',[743.1,723.38,672.32,690.6,620.98]],['Ciência da Computação','vespertino',[780.3,766.48,719.56,737,689.22]],['Psicologia','matutino',[771.06,751.52,701.4,727.7,678.2]],['Arquitetura','matutino',[766.68,738.62,689.84,699.76,647.1]],['Odontologia','integral',[764.36,746.7,710.48,720.74,676.14]],['Enfermagem','matutino',[737.12,729.94,692.16,705.26,664.78]],['Medicina Veterinária','integral',[755.62,745.44,699.74,707.4,663.66]]].forEach(a=>E('UFMG','ufmg',...a));
[['Medicina','São Carlos',[816.55,812.84,765.55,807.25,744.1]],['Economia','Sorocaba',[765.12,744.1,705.68,715.33,663.71]],['Administração','Sorocaba',[747.43,740.04,703.95,708.54,663.23]],['Ciência da Computação','São Carlos',[799.05,780.95,740.53,761.98,701.19]],['Engenharia de Computação','São Carlos',[818.89,792.71,760.83,748.86,719.13]],['Psicologia','São Carlos',[763.96,749.43,708.28,723.19,693.49]],['Enfermagem','São Carlos',[742.91,735.58,698.64,731.48,684.15]],['Engenharia Civil','São Carlos',[768.11,740.58,682.27,706.73,657.66]],['Engenharia Mecânica','São Carlos',[789.33,759.41,701.49,723.64,650.06]],['Engenharia Elétrica','São Carlos',[785.45,740.34,672.62,717.43,636.95]],['Engenharia de Produção','São Carlos',[807.49,756.83,689.15,692.21,634.1]]].forEach(a=>E('UFSCar','ufscar',...a));
[['Direito','Osasco, integral',[792.49,769.68,745.87,739.46,717.42]],['Economia','Osasco, integral',[792.06,777.87,724.85,734.62,683.91]],['Administração','Osasco, integral',[768.09,742.14,700.03,720.73,681.03]],['Relações Internacionais','Osasco, integral',[776.19,757.68,719.28,730.97,703.27]],['Psicologia','Santos',[763.53,742.81,718.71,722.63,697.43]],['Enfermagem','integral',[755.87,732.43,703.98,706.38,652.7]],['Engenharia Química','Diadema, integral',[775.61,749.91,715.91,687.92,621.93]],['Farmácia','Diadema, integral',[751.08,722.82,685.56,687.46,663.68]]].forEach(a=>E('Unifesp','unifesp',...a));
[['Medicina','São Paulo (FM)',[844]],['Medicina','Ribeirão Preto',[842.72]],['Economia','FEA São Paulo, integral',[821.69]],['Economia','FEA São Paulo, noturno',[818.66]],['Direito','São Francisco, matutino',[811.11]],['Direito','São Francisco, noturno',[808.95]],['Administração','FEA São Paulo, integral',[805.73]],['Ciência da Computação','São Paulo (IME)',[843.01]],['Engenharia de Computação','Poli',[832.27]],['Engenharia Civil','Poli',[811.29]],['Engenharia Mecânica','Poli',[830.76]],['Engenharia Elétrica','Poli',[819.03]],['Engenharia de Produção','Poli',[819.69]],['Engenharia Química','Poli',[816.28]],['Psicologia','São Paulo (IP)',[816.58]],['Arquitetura','São Paulo (FAU)',[814.7]],['Relações Internacionais','São Paulo, vespertino',[817.5]]].forEach(a=>E('USP pelo Enem','eusp',...a));
[['UFU','Uberlândia',842.57],['UFSC','Florianópolis',827.78],['UFTM','Uberaba',823.81],['UFPR pelo Sisu','Curitiba',817.16],['UFOP','Ouro Preto',817],['UFRN','Natal',794.37],['UFAM','Manaus',793.85]].forEach(a=>E(a[0],'medsisu','Medicina',a[1],[a[2]]));
[['Medicina','Curitiba',71],['Direito','Curitiba, matutino',56],['Economia','Curitiba, matutino',42],['Psicologia','Curitiba',52],['Arquitetura','Curitiba',50],['Ciência da Computação','Curitiba',47],['Engenharia Mecânica','Curitiba',50],['Engenharia Química','Curitiba',49],['Engenharia de Produção','Curitiba',44],['Engenharia Civil','Curitiba',38]].forEach(a=>OP.push({id:'ufpr:'+a[0]+':'+a[1],ex:'ufpr',c:a[0],uni:'UFPR',l:a[1],cut:{2020:[a[2]]}}));
/* total de questões da 1ª fase em cada edição */
const NQ=(ex,y)=>ex==='fuvest'?(y>=2027?80:90):ex==='unicamp'?72:90;
const FCUT={fuvest:{2027:'f27',2026:'f26',2025:'f25'},unicamp:{2027:'u27',2026:'u5',2025:'u5',2024:'u5',2023:'u5'},unesp:{2027:'s27',2026:'s26'},ufpr:{2020:'pcut'}};
