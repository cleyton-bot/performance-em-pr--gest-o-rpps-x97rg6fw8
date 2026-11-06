migrate(
  (app) => {
    // 1. Coleção rpps_info
    const rppsCollection = new Collection({
      name: 'rpps_info',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'ente_federativo', type: 'text', required: true },
        { name: 'unidade_gestora', type: 'text', required: true },
        { name: 'cnpj', type: 'text', required: true },
        { name: 'natureza_juridica', type: 'text' },
        { name: 'endereco', type: 'text' },
        { name: 'bairro', type: 'text' },
        { name: 'cidade', type: 'text' },
        { name: 'uf', type: 'text' },
        { name: 'cep', type: 'text' },
        { name: 'telefone', type: 'text' },
        { name: 'email_institucional', type: 'text' },
        { name: 'site', type: 'text' },
        { name: 'responsavel_legal', type: 'text' },
        { name: 'cargo_responsavel', type: 'text' },
        { name: 'cpf_responsavel', type: 'text' },
        {
          name: 'nivel_aderencia_pretendido',
          type: 'select',
          values: ['I', 'II', 'III', 'IV'],
          maxSelect: 1,
        },
        { name: 'data_inicio_preparacao', type: 'text' },
        { name: 'previsao_auditoria', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(rppsCollection)

    // 2. Coleção progestao_acoes (25 ações do manual 4.2)
    const acoesCollection = new Collection({
      name: 'progestao_acoes',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'numero', type: 'text', required: true }, // ex: "1.1", "2.1", "3.1"
        {
          name: 'dimensao',
          type: 'select',
          required: true,
          values: ['Controles Internos', 'Governança Corporativa', 'Educação Previdenciária'],
          maxSelect: 1,
        },
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'obrigatoria', type: 'bool' }, // 13 obrigatórias
        {
          name: 'nivel_minimo',
          type: 'select',
          required: true,
          values: ['I', 'II', 'III', 'IV'],
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['nao_iniciado', 'em_andamento', 'em_revisao', 'concluido'],
          maxSelect: 1,
        },
        { name: 'progresso', type: 'number', min: 0, max: 100 },
        { name: 'pontuacao_obtida', type: 'number', min: 0, max: 100 },
        { name: 'responsavel_nome', type: 'text' },
        { name: 'notas_orientacoes', type: 'text' },
        { name: 'anexo_vinculado', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_progestao_acoes_dimensao ON progestao_acoes (dimensao)',
        'CREATE INDEX idx_progestao_acoes_status ON progestao_acoes (status)',
      ],
    })
    app.save(acoesCollection)

    // 3. Coleção tarefas
    const tarefasCollection = new Collection({
      name: 'tarefas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'acao_id', type: 'relation', collectionId: acoesCollection.id, maxSelect: 1 },
        { name: 'responsavel_id', type: 'relation', collectionId: '_pb_users_auth_', maxSelect: 1 },
        { name: 'responsavel_nome', type: 'text' },
        { name: 'prazo', type: 'text', required: true },
        { name: 'prioridade', type: 'select', values: ['alta', 'media', 'baixa'], maxSelect: 1 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['pendente', 'em_andamento', 'concluida', 'bloqueada'],
          maxSelect: 1,
        },
        { name: 'evidencias_descricao', type: 'text' },
        { name: 'anexos_arquivos', type: 'file', maxSelect: 5, maxSize: 10485760 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_tarefas_status ON tarefas (status)',
        'CREATE INDEX idx_tarefas_prazo ON tarefas (prazo)',
      ],
    })
    app.save(tarefasCollection)

    // 4. Coleção certificacoes_dirigentes
    const certCollection = new Collection({
      name: 'certificacoes_dirigentes',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'nome_dirigente', type: 'text', required: true },
        { name: 'cargo', type: 'text', required: true },
        {
          name: 'orgao_vinculo',
          type: 'select',
          required: true,
          values: [
            'Diretoria Executiva',
            'Conselho Deliberativo',
            'Conselho Fiscal',
            'Comitê de Investimentos',
          ],
          maxSelect: 1,
        },
        { name: 'tipo_certificacao', type: 'text', required: true }, // ex: "CP RPPS Dirig I/II", "CGRPPS", "CPA-10", "CPA-20", "CP RPPS Inv"
        { name: 'entidade_certificadora', type: 'text' }, // ex: "APIMEC", "ANBIMA", "TOTUM", "ABIPEM"
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['certificado', 'em_processo', 'vencido', 'nao_certificado'],
          maxSelect: 1,
        },
        { name: 'data_emissao', type: 'text' },
        { name: 'data_validade', type: 'text' },
        { name: 'numero_registro', type: 'text' },
        { name: 'nivel_exigido', type: 'text' },
        { name: 'observacoes', type: 'text' },
        { name: 'comprovante', type: 'file', maxSelect: 1, maxSize: 5242880 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(certCollection)

    // 5. Coleção anexos_documentos (Modelos preenchidos: Anexos 2, 3, 10, 11, 12, etc.)
    const anexosCollection = new Collection({
      name: 'anexos_documentos',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'codigo_anexo', type: 'text', required: true }, // ex: "ANEXO_II", "ANEXO_III", "ANEXO_X", "ANEXO_XI", "ANEXO_XII"
        { name: 'titulo', type: 'text', required: true },
        { name: 'descricao', type: 'text' },
        { name: 'versao_manual', type: 'text' },
        { name: 'dados_formulario', type: 'json' }, // campos preenchidos
        {
          name: 'status_documento',
          type: 'select',
          values: ['rascunho', 'preenchido', 'aprovado', 'assinado'],
          maxSelect: 1,
        },
        { name: 'responsavel_preenchimento', type: 'text' },
        { name: 'data_conclusao', type: 'text' },
        { name: 'arquivo_gerado', type: 'file', maxSelect: 1, maxSize: 10485760 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(anexosCollection)

    // 6. Coleção cadprev_checklist
    const cadprevCollection = new Collection({
      name: 'cadprev_checklist',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'item_numero', type: 'text', required: true },
        {
          name: 'categoria',
          type: 'select',
          required: true,
          values: [
            'Documentos Institucionais',
            'Controles Internos',
            'Governança Corporativa',
            'Educação Previdenciária',
            'Certificações',
          ],
          maxSelect: 1,
        },
        { name: 'descricao_exigencia', type: 'text', required: true },
        { name: 'acao_relacionada', type: 'text' },
        { name: 'anexo_referencia', type: 'text' },
        { name: 'obrigatorio', type: 'bool' },
        {
          name: 'status_envio',
          type: 'select',
          required: true,
          values: ['pendente', 'pronto_para_envio', 'enviado_cadprev', 'deferido', 'com_pendencia'],
          maxSelect: 1,
        },
        { name: 'arquivo_evidencia', type: 'file', maxSelect: 1, maxSize: 10485760 },
        { name: 'notas_envio', type: 'text' },
        { name: 'data_envio', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(cadprevCollection)
  },
  (app) => {
    const collections = [
      'cadprev_checklist',
      'anexos_documentos',
      'certificacoes_dirigentes',
      'tarefas',
      'progestao_acoes',
      'rpps_info',
    ]
    for (const name of collections) {
      try {
        const col = app.findCollectionByNameOrId(name)
        app.delete(col)
      } catch (_) {}
    }
  },
)
