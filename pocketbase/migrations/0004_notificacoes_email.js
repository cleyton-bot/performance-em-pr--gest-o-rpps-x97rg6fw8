// 0004 — Notificações automáticas por e-mail
//
// 1) Cria a coleção "notificacoes_enviadas": registro de controle anti-duplicidade.
//    Cada linha = um alerta que já foi enviado (tarefa/dirigente + janela).
//    O job de cron consulta esta coleção antes de enviar e grava aqui após enviar,
//    então o mesmo aviso nunca sai duas vezes.
//    Regras de acesso liberadas para usuários autenticados: a UI de /agenda mostra
//    uma nota de que os alertas por e-mail estão ativos e pode listar o histórico.
//
// 2) O job diário "alertas-prazos" e o endpoint de disparo manual ficam no hook
//    pocketbase/hooks/alertas_prazos.js — cronAdd/routerAdd são globais de hook,
//    indisponíveis em migrations.
migrate(
  (app) => {
    const usersCollectionId = '_pb_users_auth_'

    const collection = new Collection({
      name: 'notificacoes_enviadas',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'tarefa',
          type: 'relation',
          collectionId: app.findCollectionByNameOrId('tarefas').id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'certificacao',
          type: 'relation',
          collectionId: app.findCollectionByNameOrId('certificacoes_dirigentes').id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'janela',
          type: 'select',
          required: true,
          values: [
            'tarefa_vencida',
            'tarefa_7_dias',
            'cert_vencida',
            'cert_90_dias',
            'cert_60_dias',
            'cert_30_dias',
          ],
          maxSelect: 1,
        },
        { name: 'destinatario', type: 'text', required: true, max: 255 },
        { name: 'enviado_em', type: 'date' },
        {
          name: 'registrado_por',
          type: 'relation',
          collectionId: usersCollectionId,
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_notif_enviadas_dedup ON notificacoes_enviadas (janela, destinatario, tarefa, certificacao)',
        'CREATE INDEX idx_notif_enviadas_janela ON notificacoes_enviadas (janela)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId('notificacoes_enviadas')
      app.delete(collection)
    } catch (e) {}
  },
)
