// 0006 — Escala de aderência I–IV no módulo de Auditoria da Certificação
//
// Substitui o modelo de pontuação anterior (status conforme / parcialmente
// conforme / não conforme + nota 0–10, percentual = média × 10) pela ESCALA
// DE ADERÊNCIA do programa Pró-Gestão:
//   I – Inicial (25%) · II – Em estruturação (50%) · III – Adequado (75%)
//   IV – Pleno (100%)
//
// 1) auditoria_etapas: novo campo select "nivel_aderencia" (I, II, III, IV).
//    Os campos legados status_verificacao/nota são MANTIDOS na coleção e
//    continuam preenchidos pelo app (derivados do nível escolhido) para que
//    o job de alertas "alertas-prazos" (filtro status_verificacao =
//    'nao_conforme') e os relatórios já emitidos sigam funcionando sem
//    nenhuma mudança de comportamento.
//
// 2) Conversão idempotente dos registros antigos — apenas etapas ainda sem
//    nível recebem o nível equivalente:
//      conforme + nota >= 8    → IV
//      conforme                → III
//      parcialmente_conforme   → II
//      nao_conforme            → I
//      pendente                → permanece sem nível
//    Em base vazia a conversão é um no-op.
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('auditoria_etapas')
    if (!col.fields.getByName('nivel_aderencia')) {
      col.fields.add(
        new SelectField({
          name: 'nivel_aderencia',
          values: ['I', 'II', 'III', 'IV'],
          maxSelect: 1,
        }),
      )
    }
    app.save(col)

    // ---- conversão dos registros antigos (idempotente) ----
    const etapas = app.findRecordsByFilter('auditoria_etapas', "id != ''", '', 0, 0)
    for (var i = 0; i < etapas.length; i++) {
      var e = etapas[i]
      if (e.getString('nivel_aderencia')) continue
      var status = e.getString('status_verificacao')
      var nivel
      if (status === 'conforme') nivel = e.getFloat('nota') >= 8 ? 'IV' : 'III'
      else if (status === 'parcialmente_conforme') nivel = 'II'
      else if (status === 'nao_conforme') nivel = 'I'
      else continue // pendente: fica sem nível até ser avaliada no novo modelo
      e.set('nivel_aderencia', nivel)
      app.save(e)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('auditoria_etapas')
    if (col.fields.getByName('nivel_aderencia')) {
      col.fields.removeByName('nivel_aderencia')
    }
    app.save(col)
  },
)
