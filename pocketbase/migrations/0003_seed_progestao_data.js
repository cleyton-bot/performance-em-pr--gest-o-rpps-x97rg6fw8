migrate(
  (app) => {
    // 1. Seed Usuário Admin
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    let adminUserId = ''
    try {
      const admin = app.findAuthRecordByEmail(
        '_pb_users_auth_',
        'cleyton@bittencourtassessoria.adv.br',
      )
      adminUserId = admin.id
      admin.set('name', 'Cleyton Bittencourt')
      admin.set('role', 'admin')
      admin.set('position', 'Assessor Previdenciário / Consultor Chefe')
      admin.set('vinculo', 'diretoria')
      admin.set('phone', '(11) 98765-4321')
      app.save(admin)
    } catch (_) {
      const newAdmin = new Record(users)
      newAdmin.setEmail('cleyton@bittencourtassessoria.adv.br')
      newAdmin.setPassword('Skip@Pass')
      newAdmin.setVerified(true)
      newAdmin.set('name', 'Cleyton Bittencourt')
      newAdmin.set('role', 'admin')
      newAdmin.set('position', 'Assessor Previdenciário / Consultor Chefe')
      newAdmin.set('vinculo', 'diretoria')
      newAdmin.set('phone', '(11) 98765-4321')
      app.save(newAdmin)
      adminUserId = newAdmin.id
    }

    // Seed colaboradores adicionais
    const extraUsers = [
      {
        email: 'gestao.rpps@exemplo.gov.br',
        name: 'Dra. Maria Helena Souza',
        role: 'gestao',
        position: 'Diretora Presidente do RPPS',
        vinculo: 'diretoria',
        phone: '(11) 3456-7801',
      },
      {
        email: 'tecnico.rpps@exemplo.gov.br',
        name: 'Carlos Eduardo Mendes',
        role: 'tecnico',
        position: 'Analista de Controle Interno',
        vinculo: 'colaborador',
        phone: '(11) 3456-7802',
      },
      {
        email: 'conselheiro.rpps@exemplo.gov.br',
        name: 'Roberto Silveira Santos',
        role: 'conselheiro',
        position: 'Presidente do Conselho Deliberativo',
        vinculo: 'conselho_deliberativo',
        phone: '(11) 3456-7803',
      },
    ]

    for (const u of extraUsers) {
      try {
        app.findAuthRecordByEmail('_pb_users_auth_', u.email)
      } catch (_) {
        const rec = new Record(users)
        rec.setEmail(u.email)
        rec.setPassword('Skip@Pass')
        rec.setVerified(true)
        rec.set('name', u.name)
        rec.set('role', u.role)
        rec.set('position', u.position)
        rec.set('vinculo', u.vinculo)
        rec.set('phone', u.phone)
        app.save(rec)
      }
    }

    // 2. Seed RPPS Info
    const rppsCol = app.findCollectionByNameOrId('rpps_info')
    const existingRpps = app.findRecordsByFilter('rpps_info', '', '', 1, 0)
    if (existingRpps.length === 0) {
      const rpps = new Record(rppsCol)
      rpps.set('ente_federativo', 'Município de Boa Esperança')
      rpps.set('unidade_gestora', 'Instituto de Previdência dos Servidores Municipais (IPREM-BE)')
      rpps.set('cnpj', '12.345.678/0001-90')
      rpps.set('natureza_juridica', 'Autarquia Municipal')
      rpps.set('endereco', 'Avenida dos Pioneiros, nº 500')
      rpps.set('bairro', 'Centro Administrativo')
      rpps.set('cidade', 'Boa Esperança')
      rpps.set('uf', 'SP')
      rpps.set('cep', '14000-000')
      rpps.set('telefone', '(11) 3456-7800')
      rpps.set('email_institucional', 'contato@iprembe.sp.gov.br')
      rpps.set('site', 'https://iprembe.sp.gov.br')
      rpps.set('responsavel_legal', 'Dra. Maria Helena Souza')
      rpps.set('cargo_responsavel', 'Diretora-Presidente')
      rpps.set('cpf_responsavel', '123.456.789-00')
      rpps.set('nivel_aderencia_pretendido', 'II')
      rpps.set('data_inicio_preparacao', '2024-01-15')
      rpps.set('previsao_auditoria', '2025-06-30')
      app.save(rpps)
    }

    // 3. Seed das 25 Ações do Pró-Gestão RPPS (Manual v4.2)
    const acoesCol = app.findCollectionByNameOrId('progestao_acoes')
    const existingAcoes = app.findRecordsByFilter('progestao_acoes', '', '', 1, 0)
    if (existingAcoes.length === 0) {
      const acoes = [
        // Dimensão 1: Controles Internos (8 ações)
        {
          numero: '1.1',
          dimensao: 'Controles Internos',
          titulo: 'Mapeamento das Atividades das Áreas de Gestão',
          descricao:
            'Mapeamento dos processos críticos e fluxogramas das áreas de benefícios, arrecadação, investimentos e compensação.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes:
            'Fluxogramas e manuais de procedimentos arquivados e validados pela diretoria.',
        },
        {
          numero: '1.2',
          dimensao: 'Controles Internos',
          titulo: 'Manual de Procedimentos',
          descricao:
            'Elaboração, publicação e divulgação do manual contendo a padronização dos procedimentos operacionais padrão (POP).',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes:
            'Portaria de homologação dos POPs publicada no diário oficial municipal.',
        },
        {
          numero: '1.3',
          dimensao: 'Controles Internos',
          titulo: 'Treinamento e Capacitação dos Servidores da Unidade Gestora',
          descricao:
            'Plano anual de capacitação continuada para os servidores e dirigentes do RPPS.',
          obrigatoria: false,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 75,
          pontuacao_obtida: 75,
          notas_orientacoes: 'Cursos realizados em 2024 na ABIPEM e EGP municipal.',
        },
        {
          numero: '1.4',
          dimensao: 'Controles Internos',
          titulo: 'Estrutura de Controle Interno',
          descricao:
            'Instituição de unidade ou responsável formal pelo controle interno do RPPS com plano de auditoria interna anual.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Auditor interno designado por ato normativo.',
        },
        {
          numero: '1.5',
          dimensao: 'Controles Internos',
          titulo: 'Política de Segurança da Informação (PSI)',
          descricao:
            'Formalização da PSI abordando controle de acessos, backup de bases previdenciárias e conformidade com a LGPD.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 80,
          pontuacao_obtida: 80,
          notas_orientacoes: 'PSI aprovada e termo de sigilo assinado pelos servidores.',
        },
        {
          numero: '1.6',
          dimensao: 'Controles Internos',
          titulo: 'Gestão e Preservação de Documentos',
          descricao:
            'Tabela de temporalidade documental e digitalização do acervo de pastas funcionais e financeiras.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_andamento',
          progresso: 60,
          pontuacao_obtida: 60,
          notas_orientacoes: 'Digitalização das pastas de aposentados concluída em 70%.',
        },
        {
          numero: '1.7',
          dimensao: 'Controles Internos',
          titulo: 'Gestão de Riscos Operacionais',
          descricao:
            'Identificação, avaliação, matriz de riscos e planos de mitigação para processos-chave do RPPS.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_revisao',
          progresso: 50,
          pontuacao_obtida: 50,
          notas_orientacoes: 'Matriz de risco elaborada pela consultoria aguardando revisão.',
        },
        {
          numero: '1.8',
          dimensao: 'Controles Internos',
          titulo: 'Auditorias de Conformidade e Acompanhamento',
          descricao:
            'Realização periódica de auditorias de conformidade nos benefícios concedidos e na arrecadação.',
          obrigatoria: false,
          nivel_minimo: 'III',
          status: 'nao_iniciado',
          progresso: 0,
          pontuacao_obtida: 0,
          notas_orientacoes: 'Prevista para implantação no nível III.',
        },

        // Dimensão 2: Governança Corporativa (12 ações)
        {
          numero: '2.1',
          dimensao: 'Governança Corporativa',
          titulo: 'Planejamento Estratégico',
          descricao:
            'Planejamento estratégico plurianual com missão, visão, valores, objetivos e indicadores de desempenho.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Plano Estratégico 2024-2027 aprovado pelo Conselho Deliberativo.',
        },
        {
          numero: '2.2',
          dimensao: 'Governança Corporativa',
          titulo: 'Relatório de Gestão Atuarial e Acompanhamento',
          descricao:
            'Acompanhamento sistemático do plano de amortização e hipóteses da avaliação atuarial anual.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Nota técnica atuarial e DRAA enviados e aprovados.',
        },
        {
          numero: '2.3',
          dimensao: 'Governança Corporativa',
          titulo: 'Código de Conduta Ética e Integridade',
          descricao:
            'Elaboração e divulgação do Código de Ética aplicável aos dirigentes, conselheiros e servidores.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Comissão de Ética instituída e código divulgado na intranet.',
        },
        {
          numero: '2.4',
          dimensao: 'Governança Corporativa',
          titulo: 'Política de Investimentos e Gestão de Ativos',
          descricao:
            'Elaboração da Política de Investimentos anual, relatórios mensais do Comitê e credenciamento de instituições.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Política 2025 aprovada e enviada via Cadprev.',
        },
        {
          numero: '2.5',
          dimensao: 'Governança Corporativa',
          titulo: 'Transparência Pública e Portal da Previdência',
          descricao:
            'Publicação atualizada no site de balanços, atas, DAIR, DPIN, atas de conselhos e relatórios de despesas.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 90,
          pontuacao_obtida: 90,
          notas_orientacoes: 'Portal 100% atualizado, faltam atas do último mês.',
        },
        {
          numero: '2.6',
          dimensao: 'Governança Corporativa',
          titulo: 'Ouvidoria e Canal de Comunicação com Segurados',
          descricao:
            'Instituição de canal formal de ouvidoria com relatórios periódicos de manifestações e tempo de resposta.',
          obrigatoria: false,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 85,
          pontuacao_obtida: 85,
          notas_orientacoes: 'Sistema FalaBR integrado e relatório semestral publicado.',
        },
        {
          numero: '2.7',
          dimensao: 'Governança Corporativa',
          titulo: 'Comitê de Investimentos Instituído e Atuante',
          descricao:
            'Regimento interno do Comitê de Investimentos, atas mensais de deliberação e relatórios trimestrais de risco.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Membros nomeados por portaria, todos com certificação em dia.',
        },
        {
          numero: '2.8',
          dimensao: 'Governança Corporativa',
          titulo: 'Conselhos Deliberativo e Fiscal Atuantes',
          descricao:
            'Reuniões ordinárias periódicas com registro em atas circunstanciadas e pareceres conclusivos dos balancetes.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Calendário anual de reuniões cumprido com assiduidade.',
        },
        {
          numero: '2.9',
          dimensao: 'Governança Corporativa',
          titulo: 'Certificação Profissional dos Dirigentes e Conselheiros',
          descricao:
            'Cumprimento das exigências de certificação profissional do art. 8º-B da Lei 9.717/98 e Portaria MTP.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 85,
          pontuacao_obtida: 85,
          notas_orientacoes:
            'Diretoria e Comitê certificados; 1 conselheiro fiscal em processo de prova.',
        },
        {
          numero: '2.10',
          dimensao: 'Governança Corporativa',
          titulo: 'Critérios de Escolha dos Dirigentes e Conselheiros',
          descricao:
            'Normatização de critérios mínimos de qualificação técnica e reputação ilibada para nomeações.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_andamento',
          progresso: 65,
          pontuacao_obtida: 65,
          notas_orientacoes: 'Projeto de Lei complementar em tramitação na Câmara Municipal.',
        },
        {
          numero: '2.11',
          dimensao: 'Governança Corporativa',
          titulo: 'Mandatos dos Dirigentes e Sucessão',
          descricao:
            'Regras claras de fixação de mandatos não coincidentes com o mandato do chefe do Poder Executivo.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_revisao',
          progresso: 40,
          pontuacao_obtida: 40,
          notas_orientacoes: 'Análise jurídica da assessoria em andamento.',
        },
        {
          numero: '2.12',
          dimensao: 'Governança Corporativa',
          titulo: 'Avaliação de Desempenho dos Colegiados',
          descricao:
            'Autoavaliação periódica dos membros dos conselhos e do comitê com plano de aprimoramento contínuo.',
          obrigatoria: false,
          nivel_minimo: 'III',
          status: 'nao_iniciado',
          progresso: 0,
          pontuacao_obtida: 0,
          notas_orientacoes: 'Nível III.',
        },

        // Dimensão 3: Educação Previdenciária (5 ações)
        {
          numero: '3.1',
          dimensao: 'Educação Previdenciária',
          titulo: 'Programa de Educação Previdenciária e Financeira',
          descricao:
            'Instituição formal de programa anual de educação previdenciária e financeira para segurados e beneficiários.',
          obrigatoria: true,
          nivel_minimo: 'I',
          status: 'em_andamento',
          progresso: 70,
          pontuacao_obtida: 70,
          notas_orientacoes: 'Cartilhas distribuídas e 2 workshops presenciais realizados.',
        },
        {
          numero: '3.2',
          dimensao: 'Educação Previdenciária',
          titulo: 'Cartilha do Segurado e Materiais Informativos',
          descricao:
            'Elaboração, distribuição física e digital da Cartilha com regras de aposentadoria e pensão.',
          obrigatoria: false,
          nivel_minimo: 'I',
          status: 'concluido',
          progresso: 100,
          pontuacao_obtida: 100,
          notas_orientacoes: 'Cartilha 2024 disponível para download no portal.',
        },
        {
          numero: '3.3',
          dimensao: 'Educação Previdenciária',
          titulo: 'Programa de Preparação para Aposentadoria (PPA)',
          descricao:
            'Ciclo de palestras e oficinas multidisciplinares (saúde, finanças, cidadania) para pré-aposentados.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_andamento',
          progresso: 50,
          pontuacao_obtida: 50,
          notas_orientacoes: '1ª turma do PPA 2024 finalizada com 35 servidores.',
        },
        {
          numero: '3.4',
          dimensao: 'Educação Previdenciária',
          titulo: 'Ciclo de Palestras e Diálogos Previdenciários',
          descricao:
            'Eventos itinerantes nos órgãos municipais explicando a situação atuarial e cálculos do benefício.',
          obrigatoria: false,
          nivel_minimo: 'II',
          status: 'em_andamento',
          progresso: 40,
          pontuacao_obtida: 40,
          notas_orientacoes: 'Encontros na Secretaria de Educação e Saúde agendados.',
        },
        {
          numero: '3.5',
          dimensao: 'Educação Previdenciária',
          titulo: 'Ações de Pós-Aposentadoria e Acolhimento',
          descricao:
            'Projetos de valorização, qualidade de vida e voluntariado para os aposentados e pensionistas.',
          obrigatoria: false,
          nivel_minimo: 'III',
          status: 'nao_iniciado',
          progresso: 0,
          pontuacao_obtida: 0,
          notas_orientacoes: 'Planejada para a próxima fase do programa.',
        },
      ]

      for (const a of acoes) {
        const rec = new Record(acoesCol)
        rec.set('numero', a.numero)
        rec.set('dimensao', a.dimensao)
        rec.set('titulo', a.titulo)
        rec.set('descricao', a.descricao)
        rec.set('obrigatoria', a.obrigatoria)
        rec.set('nivel_minimo', a.nivel_minimo)
        rec.set('status', a.status)
        rec.set('progresso', a.progresso)
        rec.set('pontuacao_obtida', a.pontuacao_obtida)
        rec.set('notas_orientacoes', a.notas_orientacoes)
        rec.set('responsavel_nome', 'Comissão Pró-Gestão')
        app.save(rec)
      }
    }

    // 4. Seed Certificações de Dirigentes
    const certCol = app.findCollectionByNameOrId('certificacoes_dirigentes')
    const existingCerts = app.findRecordsByFilter('certificacoes_dirigentes', '', '', 1, 0)
    if (existingCerts.length === 0) {
      const certs = [
        {
          nome_dirigente: 'Dra. Maria Helena Souza',
          cargo: 'Diretora Presidente',
          orgao_vinculo: 'Diretoria Executiva',
          tipo_certificacao: 'CP RPPS Dirig I',
          entidade_certificadora: 'APIMEC / ABIPEM',
          status: 'certificado',
          data_emissao: '2023-04-10',
          data_validade: '2027-04-10',
          numero_registro: 'DIR-2023-0489',
          nivel_exigido: 'Nível Intermediário',
          observacoes: 'Certificação em pleno vigor.',
        },
        {
          nome_dirigente: 'Renato Albuquerque Lima',
          cargo: 'Diretor Financeiro e de Investimentos',
          orgao_vinculo: 'Diretoria Executiva',
          tipo_certificacao: 'CGRPPS / CP RPPS Inv',
          entidade_certificadora: 'APIMEC',
          status: 'certificado',
          data_emissao: '2022-08-15',
          data_validade: '2026-08-15',
          numero_registro: 'INV-2022-1204',
          nivel_exigido: 'Nível Avançado',
          observacoes: 'Certificação profissional obrigatória para gestor de recursos.',
        },
        {
          nome_dirigente: 'Roberto Silveira Santos',
          cargo: 'Presidente do Conselho Deliberativo',
          orgao_vinculo: 'Conselho Deliberativo',
          tipo_certificacao: 'CP RPPS Cdel I',
          entidade_certificadora: 'TOTUM',
          status: 'certificado',
          data_emissao: '2023-11-20',
          data_validade: '2027-11-20',
          numero_registro: 'CON-2023-8821',
          nivel_exigido: 'Nível Básico',
          observacoes: 'Membro titular representante dos servidores ativos.',
        },
        {
          nome_dirigente: 'Fabiana Toledo Costa',
          cargo: 'Membro Titular do Conselho Fiscal',
          orgao_vinculo: 'Conselho Fiscal',
          tipo_certificacao: 'CP RPPS Cfis I',
          entidade_certificadora: 'FGV / ABIPEM',
          status: 'em_processo',
          data_emissao: '',
          data_validade: '2025-04-15',
          numero_registro: '',
          nivel_exigido: 'Nível Básico',
          observacoes: 'Inscrição na prova realizada para 28/03/2025.',
        },
        {
          nome_dirigente: 'Marcos Vinicius Prado',
          cargo: 'Membro do Comitê de Investimentos',
          orgao_vinculo: 'Comitê de Investimentos',
          tipo_certificacao: 'CPA-20 / CP RPPS Inv',
          entidade_certificadora: 'ANBIMA',
          status: 'certificado',
          data_emissao: '2021-03-05',
          data_validade: '2025-03-05',
          numero_registro: 'ANB-998214',
          nivel_exigido: 'Nível Básico',
          observacoes: 'Alerta de renovação necessária em menos de 60 dias!',
        },
      ]

      for (const c of certs) {
        const rec = new Record(certCol)
        rec.set('nome_dirigente', c.nome_dirigente)
        rec.set('cargo', c.cargo)
        rec.set('orgao_vinculo', c.orgao_vinculo)
        rec.set('tipo_certificacao', c.tipo_certificacao)
        rec.set('entidade_certificadora', c.entidade_certificadora)
        rec.set('status', c.status)
        rec.set('data_emissao', c.data_emissao)
        rec.set('data_validade', c.data_validade)
        rec.set('numero_registro', c.numero_registro)
        rec.set('nivel_exigido', c.nivel_exigido)
        rec.set('observacoes', c.observacoes)
        app.save(rec)
      }
    }

    // 5. Seed Anexos de Modelos (2, 3, 10, 11, 12)
    const anexosCol = app.findCollectionByNameOrId('anexos_documentos')
    const existingAnexos = app.findRecordsByFilter('anexos_documentos', '', '', 1, 0)
    if (existingAnexos.length === 0) {
      const anexos = [
        {
          codigo_anexo: 'ANEXO_II',
          titulo: 'Anexo II — Termo de Adesão ao Pró-Gestão RPPS',
          descricao:
            'Termo formal assinado pelo Chefe do Poder Executivo e dirigente máximo do RPPS comprometendo-se com o programa.',
          versao_manual: 'Manual 4.2',
          status_documento: 'preenchido',
          responsavel_preenchimento: 'Cleyton Bittencourt',
          data_conclusao: '2024-02-10',
          dados_formulario: JSON.stringify({
            ente: 'Município de Boa Esperança',
            unidade: 'IPREM-BE',
            cnpj: '12.345.678/0001-90',
            prefeito: 'Dr. João Carlos de Oliveira',
            cargo_prefeito: 'Prefeito Municipal',
            dirigente_rpps: 'Dra. Maria Helena Souza',
            nivel_pretendido: 'II',
            data_assinatura: '2024-02-10',
            declaracao_compromisso: true,
          }),
        },
        {
          codigo_anexo: 'ANEXO_III',
          titulo: 'Anexo III — Autoavaliação de Aderência às Ações',
          descricao:
            'Planilha de autoavaliação detalhada contendo a pontuação pretendida nas 25 ações.',
          versao_manual: 'Manual 4.2',
          status_documento: 'preenchido',
          responsavel_preenchimento: 'Carlos Eduardo Mendes',
          data_conclusao: '2024-03-01',
          dados_formulario: JSON.stringify({
            total_pontos_controles: 565,
            total_pontos_governanca: 885,
            total_pontos_educacao: 260,
            pontuacao_global: 1710,
            percentual_global: 78.5,
            nivel_alcancavel: 'Nível II',
          }),
        },
        {
          codigo_anexo: 'ANEXO_X',
          titulo: 'Anexo X — Declaração de Cumprimento das Exigências do Conselho e Diretoria',
          descricao:
            'Atestado de que a diretoria e conselheiros atendem aos requisitos legais de elegibilidade e certificação.',
          versao_manual: 'Manual 4.2',
          status_documento: 'preenchido',
          responsavel_preenchimento: 'Dra. Maria Helena Souza',
          data_conclusao: '2024-04-15',
          dados_formulario: JSON.stringify({
            total_dirigentes: 3,
            total_certificados: 3,
            conselheiros_deliberativos: 6,
            conselheiros_fiscais: 4,
            percentual_conselho_certificado: 80,
          }),
        },
        {
          codigo_anexo: 'ANEXO_XI',
          titulo: 'Anexo XI — Relatório de Controle Interno e Evidências',
          descricao:
            'Relatório consolidado demonstrando a existência e atuação da unidade de controle interno previdenciário.',
          versao_manual: 'Manual 4.2',
          status_documento: 'rascunho',
          responsavel_preenchimento: 'Carlos Eduardo Mendes',
          data_conclusao: '',
          dados_formulario: JSON.stringify({
            ato_criacao_ci: 'Portaria nº 142/2023',
            responsavel_ci: 'Carlos Eduardo Mendes',
            auditorias_realizadas: 4,
            recomendacoes_atendidas: '85%',
          }),
        },
        {
          codigo_anexo: 'ANEXO_XII',
          titulo: 'Anexo XII — Declaração de Veracidade e Documentação Comprobatória',
          descricao:
            'Declaração formal de veracidade de todos os documentos e evidências anexadas ao processo de auditoria.',
          versao_manual: 'Manual 4.2',
          status_documento: 'rascunho',
          responsavel_preenchimento: 'Dra. Maria Helena Souza',
          data_conclusao: '',
          dados_formulario: JSON.stringify({
            responsavel: 'Dra. Maria Helena Souza',
            cpf: '123.456.789-00',
            local_data: 'Boa Esperança, SP',
          }),
        },
      ]

      for (const anexo of anexos) {
        const rec = new Record(anexosCol)
        rec.set('codigo_anexo', anexo.codigo_anexo)
        rec.set('titulo', anexo.titulo)
        rec.set('descricao', anexo.descricao)
        rec.set('versao_manual', anexo.versao_manual)
        rec.set('status_documento', anexo.status_documento)
        rec.set('responsavel_preenchimento', anexo.responsavel_preenchimento)
        rec.set('data_conclusao', anexo.data_conclusao)
        rec.set('dados_formulario', anexo.dados_formulario)
        app.save(rec)
      }
    }

    // 6. Seed Checklist Cadprev
    const cadprevCol = app.findCollectionByNameOrId('cadprev_checklist')
    const existingCadprev = app.findRecordsByFilter('cadprev_checklist', '', '', 1, 0)
    if (existingCadprev.length === 0) {
      const items = [
        {
          item_numero: '01',
          categoria: 'Documentos Institucionais',
          descricao_exigencia:
            'Termo de Adesão ao Pró-Gestão assinado pelos chefes dos poderes e gestor (Anexo II)',
          acao_relacionada: 'Geral',
          anexo_referencia: 'Anexo II',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Documento assinado digitalmente ICP-Brasil e validado.',
        },
        {
          item_numero: '02',
          categoria: 'Documentos Institucionais',
          descricao_exigencia: 'Lei de criação da autarquia e alterações vigentes',
          acao_relacionada: 'Geral',
          anexo_referencia: '-',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Lei Complementar nº 45/2010 consolidada.',
        },
        {
          item_numero: '03',
          categoria: 'Controles Internos',
          descricao_exigencia:
            'Manual de Procedimentos Operacionais Padrão (POP) e fluxogramas das áreas',
          acao_relacionada: 'Ação 1.1 e 1.2',
          anexo_referencia: 'POP-IPREM-2024',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Manual aprovado pela Diretoria Executiva.',
        },
        {
          item_numero: '04',
          categoria: 'Controles Internos',
          descricao_exigencia: 'Ato de designação e relatório da Unidade de Controle Interno',
          acao_relacionada: 'Ação 1.4',
          anexo_referencia: 'Anexo XI',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Portaria nº 142/2023 e plano anual de auditoria.',
        },
        {
          item_numero: '05',
          categoria: 'Controles Internos',
          descricao_exigencia: 'Política de Segurança da Informação aprovada e termos de sigilo',
          acao_relacionada: 'Ação 1.5',
          anexo_referencia: 'PSI-v2.pdf',
          obrigatorio: true,
          status_envio: 'pendente',
          notas_envio: 'Aguardando coleta de 2 assinaturas pendentes.',
        },
        {
          item_numero: '06',
          categoria: 'Governança Corporativa',
          descricao_exigencia: 'Planejamento Estratégico plurianual aprovado pelos conselhos',
          acao_relacionada: 'Ação 2.1',
          anexo_referencia: 'PlanEst-2024-2027',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Aprovado em ata da reunião ordinária de Dezembro.',
        },
        {
          item_numero: '07',
          categoria: 'Governança Corporativa',
          descricao_exigencia: 'Código de Conduta Ética e Regimento da Comissão de Ética',
          acao_relacionada: 'Ação 2.3',
          anexo_referencia: 'CodEtica-IPREM',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Publicado na imprensa oficial municipal.',
        },
        {
          item_numero: '08',
          categoria: 'Governança Corporativa',
          descricao_exigencia: 'Política de Investimentos anual aprovada e ata de deliberação',
          acao_relacionada: 'Ação 2.4',
          anexo_referencia: 'PI-2025.pdf',
          obrigatorio: true,
          status_envio: 'enviado_cadprev',
          data_envio: '2024-12-28',
          notas_envio: 'Transmitido com sucesso no sistema Cadprev da SPREV.',
        },
        {
          item_numero: '09',
          categoria: 'Certificações',
          descricao_exigencia:
            'Comprovantes de certificação profissional dos dirigentes e conselheiros',
          acao_relacionada: 'Ação 2.9',
          anexo_referencia: 'Anexo X',
          obrigatorio: true,
          status_envio: 'pronto_para_envio',
          notas_envio: 'Certificados digitais emitidos pela APIMEC e TOTUM anexados.',
        },
        {
          item_numero: '10',
          categoria: 'Educação Previdenciária',
          descricao_exigencia:
            'Programa Anual de Educação Previdenciária e relatórios de eventos realizados',
          acao_relacionada: 'Ação 3.1',
          anexo_referencia: 'ProgEduc-2024',
          obrigatorio: true,
          status_envio: 'pendente',
          notas_envio: 'Consolidando listas de presenças dos workshops.',
        },
      ]

      for (const it of items) {
        const rec = new Record(cadprevCol)
        rec.set('item_numero', it.item_numero)
        rec.set('categoria', it.categoria)
        rec.set('descricao_exigencia', it.descricao_exigencia)
        rec.set('acao_relacionada', it.acao_relacionada)
        rec.set('anexo_referencia', it.anexo_referencia)
        rec.set('obrigatorio', it.obrigatorio)
        rec.set('status_envio', it.status_envio)
        rec.set('notas_envio', it.notas_envio)
        if (it.data_envio) rec.set('data_envio', it.data_envio)
        app.save(rec)
      }
    }

    // 7. Seed Tarefas vinculadas às ações
    const tarefasCol = app.findCollectionByNameOrId('tarefas')
    const existingTarefas = app.findRecordsByFilter('tarefas', '', '', 1, 0)
    if (existingTarefas.length === 0) {
      const acoesList = app.findRecordsByFilter('progestao_acoes', '', '', 25, 0)
      const getAcaoId = (num) => {
        const f = acoesList.find((a) => a.getString('numero') === num)
        return f ? f.id : ''
      }

      const tarefas = [
        {
          titulo: 'Finalizar termos de sigilo da Política de Segurança da Informação',
          descricao:
            'Colher assinatura dos novos estagiários e servidores lotados no protocolo referente à PSI (Ação 1.5).',
          acao_id: getAcaoId('1.5'),
          responsavel_nome: 'Carlos Eduardo Mendes',
          prazo: '2025-02-28',
          prioridade: 'alta',
          status: 'em_andamento',
          evidencias_descricao: 'Termos impressos aguardando apenas 2 assinaturas presenciais.',
        },
        {
          titulo: 'Emitir certidão de renovação da certificação CPA-20 de Marcos Vinicius',
          descricao:
            'Acompanhar inscrição no exame de atualização periódica da certificação de investimentos que expira em março.',
          acao_id: getAcaoId('2.9'),
          responsavel_nome: 'Cleyton Bittencourt',
          prazo: '2025-02-20',
          prioridade: 'alta',
          status: 'pendente',
          evidencias_descricao: 'Dirigente avisado e material de estudo enviado.',
        },
        {
          titulo: 'Publicar atas das reuniões de Janeiro do Conselho Deliberativo no Portal',
          descricao:
            'Carregar os PDFs assinados das atas ordinárias de janeiro no Portal da Transparência (Ação 2.5).',
          acao_id: getAcaoId('2.5'),
          responsavel_nome: 'Carlos Eduardo Mendes',
          prazo: '2025-02-15',
          prioridade: 'media',
          status: 'concluida',
          evidencias_descricao: 'Link público gerado e auditado no portal.',
        },
        {
          titulo: 'Concluir preenchimento do Anexo XI (Controle Interno)',
          descricao:
            'Elaborar o relatório sintético das auditorias realizadas no último trimestre para compor o pacote da auditoria externa.',
          acao_id: getAcaoId('1.4'),
          responsavel_nome: 'Carlos Eduardo Mendes',
          prazo: '2025-03-10',
          prioridade: 'alta',
          status: 'em_andamento',
          evidencias_descricao: 'Minuta preliminar elaborada em 60%.',
        },
        {
          titulo: 'Realizar 2º Módulo do Programa de Preparação para Aposentadoria (PPA)',
          descricao:
            'Oficina de planejamento financeiro e longevidade ativa para os servidores com data provável de aposentadoria em 2025/2026.',
          acao_id: getAcaoId('3.3'),
          responsavel_nome: 'Dra. Maria Helena Souza',
          prazo: '2025-03-25',
          prioridade: 'media',
          status: 'pendente',
          evidencias_descricao: 'Local reservado no auditório da prefeitura.',
        },
        {
          titulo: 'Revisar matriz de risco operacional com a consultoria',
          descricao:
            'Ajustar mapa de riscos dos processos de cálculo de benefícios e compensação previdenciária Comprev.',
          acao_id: getAcaoId('1.7'),
          responsavel_nome: 'Cleyton Bittencourt',
          prazo: '2025-03-15',
          prioridade: 'alta',
          status: 'em_andamento',
          evidencias_descricao: 'Planilha de análise de impacto e probabilidade compartilhada.',
        },
      ]

      for (const t of tarefas) {
        const rec = new Record(tarefasCol)
        rec.set('titulo', t.titulo)
        rec.set('descricao', t.descricao)
        if (t.acao_id) rec.set('acao_id', t.acao_id)
        rec.set('responsavel_nome', t.responsavel_nome)
        rec.set('prazo', t.prazo)
        rec.set('prioridade', t.prioridade)
        rec.set('status', t.status)
        rec.set('evidencias_descricao', t.evidencias_descricao)
        app.save(rec)
      }
    }
  },
  (app) => {
    // rollback opcional
  },
)
