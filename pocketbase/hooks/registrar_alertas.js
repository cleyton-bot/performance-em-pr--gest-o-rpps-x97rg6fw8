// registrar_alertas.js — registra o job diário e o endpoint de disparo manual.
//
// Os callbacks do JSVM do PocketBase rodam em uma VM separada e não enxergam
// declarações top-level de outros arquivos, então a lógica fica em
// alertas_prazos.js e é carregada aqui com require(__hooks + '/alertas_prazos.js').
//
//  - Cron "alertas-prazos": diário às 06:05 UTC (≈ 03:05 em Brasília).
//  - Disparo manual (teste): POST /backend/v1/alertas-prazos/executar
//    (prefixo /backend/v1/ — /api/ é namespace reservado do PocketBase).

cronAdd('alertas-prazos', '5 6 * * *', function () {
  try {
    require(`${__hooks}/alertas_prazos.js`).executar()
  } catch (erro) {
    console.log('alertas: falha no job diário: ' + erro)
  }
})

routerAdd('POST', '/backend/v1/alertas-prazos/executar', function (e) {
  try {
    var resultado = require(`${__hooks}/alertas_prazos.js`).executar()
    e.json(200, { ok: true, resultado: resultado })
  } catch (erro) {
    console.log('alertas: falha no disparo manual: ' + erro)
    e.json(500, { ok: false, erro: String(erro) })
  }
})
