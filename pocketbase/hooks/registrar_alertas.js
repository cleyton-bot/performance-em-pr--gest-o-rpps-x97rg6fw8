// registrar_alertas.js — registra o job diário e o endpoint de disparo manual.
//
// Os callbacks do JSVM do PocketBase rodam em uma VM separada e não enxergam
// declarações top-level de outros arquivos, então a lógica fica em
// alertas_prazos.js e é carregada aqui com require(__hooks + '/alertas_prazos.js').
//
//  - Cron "alertas-prazos": diário às 06:05 UTC (≈ 03:05 em Brasília).
//  - Disparo manual (teste): POST /backend/v1/alertas-prazos/executar
//    (prefixo /backend/v1/ — /api/ é namespace reservado do PocketBase).
//
// LGPD: o disparo manual só é aceito de um usuário autenticado com papel
// Administrador ou Gestão — o job dispara e-mails em massa para os membros da
// equipe e não pode ser provocado por qualquer conta autenticada.

cronAdd('alertas-prazos', '5 6 * * *', function () {
  try {
    require(`${__hooks}/alertas_prazos.js`).executar()
  } catch (erro) {
    console.log('alertas: falha no job diário: ' + erro)
  }
})

routerAdd('POST', '/backend/v1/alertas-prazos/executar', function (e) {
  // Autorização: só admin/gestão disparam manualmente. O retorno é genérico
  // (403) para não revelar existência/estrutura do endpoint a terceiros.
  var auth = e.auth
  var papel = ''
  if (auth) {
    try {
      papel = auth.getString('role')
    } catch (err) {}
  }
  if (!auth || (papel !== 'admin' && papel !== 'gestao')) {
    console.log('alertas: disparo manual recusado (sem autorização)')
    e.json(403, { ok: false, erro: 'Acesso restrito à Administração e à Gestão.' })
    return
  }

  try {
    var resultado = require(`${__hooks}/alertas_prazos.js`).executar()
    e.json(200, { ok: true, resultado: resultado })
  } catch (erro) {
    console.log('alertas: falha no disparo manual: ' + erro)
    e.json(500, { ok: false, erro: String(erro) })
  }
})
