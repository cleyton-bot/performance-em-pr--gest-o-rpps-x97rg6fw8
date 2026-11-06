// 0005 — Módulo de Auditoria da Certificação
//
// 1) Acrescenta o nível de acesso "auditor" ao campo role da coleção users
//    (o auditor loga como qualquer outro usuário, mas o app mostra a ele
//    APENAS o menu de Auditoria) e trava a autoalteração de role na regra
//    de update (nenhum usuário pode promover a si mesmo pela API).
//
// 2) Cria a coleção "auditoria_etapas": cada parâmetro a ser verificado na
//    auditoria da certificação, vinculado a uma ação do programa
//    (progestao_acoes). O auditor pontua (conforme / parcialmente conforme /
//    não conforme + nota 0–10), registra observações e, para etapas não
//    conformes, pode prorrogar a verificação com prazo adicional de
//    regularização + motivo.
//
// 3) Cria a coleção "auditoria_relatorios": relatório final da auditoria,
//    com pontuação geral, por dimensão, parecer e observações.
//
// 4) Na coleção notificacoes_enviadas: nova janela "auditoria_prorrogacao" e
//    campo etapa_auditoria, para o job diário de alertas avisar o auditor das
//    reavaliações prorrogadas (deduplicação por etapa).
migrate(
  (app) => {
    // ---- users: novo papel "auditor" + trava de auto-edição de role ----
    const users = app.findCollectionByNameOrId('users')
    const roleField = users.fields.getByName('role')
    if (roleField && roleField.values.indexOf('auditor') === -1) {
      roleField.values = ['admin', 'gestao', 'tecnico', 'conselheiro', 'auditor']
    }
    if (users.updateRule === 'id = @request.auth.id') {
      // Impede que o próprio usuário altere o papel dele pela API.
      users.updateRule =
        'id = @request.auth.id && @request.body.role:changed = false && @request.body.vinculo:changed = false'
    }
    app.save(users)

    // ---- regra de escrita compartilhada (auditor, admin, gestão) ----
    const regraEscrita =
      "@request.auth.id != '' && (@request.auth.role = 'auditor' || @request.auth.role = 'admin' || @request.auth.role = 'gestao')"

    // ---- auditoria_etapas ----
    const etapas = new Collection({
      name: 'auditoria_etapas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: regraEscrita,
      updateRule: regraEscrita,
      deleteRule: regraEscrita,
      fields: [
        {
          name: 'acao',
          type: 'relation',
          required: true,
          collectionId: app.findCollectionByNameOrId('progestao_acoes').id,
          cascadeDelete: false,
          maxSelect: 1,
        },
        { name: 'parametro', type: 'text', required: true, max: 500 },
        {
          name: 'status_verificacao',
          type: 'select',
          required: true,
          values: ['pendente', 'conforme', 'parcialmente_conforme', 'nao_conforme'],
          maxSelect: 1,
        },
        { name: 'nota', type: 'number', min: 0, max: 10 },
        { name: 'observacao', type: 'text', max: 5000 },
        { name: 'prazo_regularizacao', type: 'text', max: 10 },
        { name: 'motivo_prorrogacao', type: 'text', max: 2000 },
        {
          name: 'prorrogado_por',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        {
          name: 'auditor',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'avaliado_em', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_auditoria_etapa_acao ON auditoria_etapas (acao)',
        'CREATE INDEX idx_auditoria_etapa_status ON auditoria_etapas (status_verificacao)',
      ],
    })
    app.save(etapas)

    // ---- auditoria_relatorios ----
    const relatorios = new Collection({
      name: 'auditoria_relatorios',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: regraEscrita,
      updateRule: regraEscrita,
      deleteRule: regraEscrita,
      fields: [
        {
          name: 'auditor',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'data_relatorio', type: 'date' },
        {
          name: 'parecer',
          type: 'select',
          values: ['certificacao_recomendada', 'recomendada_com_ressalvas', 'nao_recomendada'],
          maxSelect: 1,
        },
        { name: 'pontuacao_geral', type: 'number', min: 0, max: 100 },
        { name: 'total_etapas', type: 'number', onlyInt: true },
        { name: 'conformes', type: 'number', onlyInt: true },
        { name: 'parciais', type: 'number', onlyInt: true },
        { name: 'nao_conformes', type: 'number', onlyInt: true },
        { name: 'por_dimensao', type: 'json', maxSize: 2000000 },
        { name: 'resumo_etapas', type: 'json', maxSize: 2000000 },
        { name: 'observacoes_gerais', type: 'text', max: 10000 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_auditoria_relatorio_created ON auditoria_relatorios (created)'],
    })
    app.save(relatorios)

    // ---- notificacoes_enviadas: janela + vínculo com a etapa ----
    const notif = app.findCollectionByNameOrId('notificacoes_enviadas')
    const janelaField = notif.fields.getByName('janela')
    if (janelaField && janelaField.values.indexOf('auditoria_prorrogacao') === -1) {
      janelaField.values = janelaField.values.concat(['auditoria_prorrogacao'])
    }
    if (!notif.fields.getByName('etapa_auditoria')) {
      notif.fields.add(
        new RelationField({
          name: 'etapa_auditoria',
          collectionId: etapas.id,
          cascadeDelete: true,
          maxSelect: 1,
        }),
      )
    }
    // Índice de deduplicação passa a considerar a etapa da auditoria.
    notif.removeIndex('idx_notif_enviadas_dedup')
    notif.addIndex(
      'idx_notif_enviadas_dedup',
      true,
      'janela,destinatario,tarefa,certificacao,etapa_auditoria',
      '',
    )
    app.save(notif)
  },
  (app) => {
    try {
      const notif = app.findCollectionByNameOrId('notificacoes_enviadas')
      const janelaField = notif.fields.getByName('janela')
      if (janelaField) {
        janelaField.values = janelaField.values.filter((v) => v !== 'auditoria_prorrogacao')
      }
      const etapaField = notif.fields.getByName('etapa_auditoria')
      if (etapaField) notif.fields.removeByName('etapa_auditoria')
      notif.removeIndex('idx_notif_enviadas_dedup')
      notif.addIndex(
        'idx_notif_enviadas_dedup',
        true,
        'janela,destinatario,tarefa,certificacao',
        '',
      )
      app.save(notif)
    } catch (e) {}
    try {
      app.delete(app.findCollectionByNameOrId('auditoria_relatorios'))
    } catch (e) {}
    try {
      app.delete(app.findCollectionByNameOrId('auditoria_etapas'))
    } catch (e) {}
    try {
      const users = app.findCollectionByNameOrId('users')
      const roleField = users.fields.getByName('role')
      if (roleField) {
        roleField.values = roleField.values.filter((v) => v !== 'auditor')
      }
      users.updateRule = 'id = @request.auth.id'
      app.save(users)
    } catch (e) {}
  },
)
