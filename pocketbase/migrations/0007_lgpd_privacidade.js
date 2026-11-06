// 0007 — Ajustes de LGPD (Lei nº 13.709/2018) nas regras de acesso.
//
// O que muda (e o que NÃO muda):
//
// 1) users.deleteRule: além de o próprio usuário poder excluir a própria conta
//    (direito de eliminação dos dados, art. 18, VI da LGPD), o Administrador
//    passa a poder excluir registros de pessoas pela tela de Cadastro —
//    antes só o próprio usuário podia se excluir. A regra de ATUALIZAÇÃO não
//    muda: o usuário edita apenas os próprios dados e não pode alterar o
//    próprio papel/vínculo (trava da migração 0005).
//
// 2) notificacoes_enviadas: a coleção guarda os ENDEREÇOS DE E-MAIL de todos
//    os destinatários das notificações automáticas (log de envio). Era visível
//    e listável por qualquer usuário autenticado; passa a valer só para
//    Administrador e Gestão. O job de alertas roda no servidor (hooks) e não
//    depende dessas regras.
//
// NÃO alteramos dados reais de contas em uso (nomes, e-mails, telefones):
// são dados operacionais legítimos do sistema, e renomear a conta do
// administrador quebraria o acesso dele. O CPF do responsável legal que existe
// na base de exemplo já é fictício (123.456.789-00).
migrate(
  (app) => {
    // ---- users: exclusão pela própria conta OU pelo administrador ----
    const users = app.findCollectionByNameOrId('users')
    users.deleteRule = "(id = @request.auth.id) || @request.auth.role = 'admin'"
    // Reforço: se a trava de auto-edição de papel/vínculo (mig. 0005) não
    // estiver aplicada, reaplica — o titular edita os PRÓPRIOS dados, mas não
    // pode se promover de papel pela API.
    if (users.updateRule === 'id = @request.auth.id') {
      users.updateRule =
        'id = @request.auth.id && @request.body.role:changed = false && @request.body.vinculo:changed = false'
    }
    app.save(users)

    // ---- notificacoes_enviadas: e-mail de destinatário só para admin/gestão ----
    const regraNotif = "@request.auth.role = 'admin' || @request.auth.role = 'gestao'"
    const notif = app.findCollectionByNameOrId('notificacoes_enviadas')
    notif.listRule = regraNotif
    notif.viewRule = regraNotif
    app.save(notif)
  },
  (app) => {
    try {
      const users = app.findCollectionByNameOrId('users')
      users.deleteRule = 'id = @request.auth.id'
      app.save(users)
    } catch (e) {}
    try {
      const notif = app.findCollectionByNameOrId('notificacoes_enviadas')
      notif.listRule = "@request.auth.id != ''"
      notif.viewRule = "@request.auth.id != ''"
      app.save(notif)
    } catch (e) {}
  },
)
