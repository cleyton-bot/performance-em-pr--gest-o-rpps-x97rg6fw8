// alertas_prazos.js — job diário de notificações por e-mail.
//
// Registrado pelo cron "alertas-prazos" (migração 0004) e também exposto como
// POST /backend/v1/alertas-prazos/executar para disparo manual em testes.
//
// O que faz, em ordem:
//   1. Lê o e-mail da unidade gestora (rpps_info.email_institucional) — é o
//      REMETENTE de todos os e-mails (requisito do usuário). Se rpps_info não
//      tiver e-mail, usa o remetente padrão do backend ($app.settings()).
//   2. Varre as tarefas não concluídas: prazo vencido ou vencendo nos próximos
//      7 dias. Envia para o e-mail do responsável (responsavel_id → users.email;
//      sem id, resolve users pelo responsavel_nome, trim+lowercase — igual ao app).
//   3. Varre as certificações: data_validade vencida ou vencendo em até 90 dias,
//      com avisos separados ao cruzar 90/60/30 dias. Destinatário: usuário cujo
//      nome bate com nome_dirigente (trim+lowercase).
//   4. Envia pelo mailer do PocketBase ($app.newMailClient()).
//   5. Grava cada envio em "notificacoes_enviadas" (índice único janela +
//      destinatário + tarefa/certificação) — o mesmo aviso nunca reenvia.
//
// LGPD (Lei nº 13.709/2018): todo e-mail leva no rodapé a identificação da
// unidade gestora como responsável pelo tratamento e a forma de solicitar
// acesso, correção, atualização ou exclusão dos dados do titular.
//
// Um registro sem e-mail válido é pulado sem quebrar o job.

// ---------- Configuração / cache ----------

var _cacheRemetente = null
var _cacheUnidade = null
var _cacheBase = null

// URL do frontend (para o link "ver no sistema" no rodapé dos e-mails).
function _baseUrl() {
  if (_cacheBase !== null) return _cacheBase
  var url = ''
  try {
    url = $os.getenv('VITE_PUBLIC_APP_URL') || ''
  } catch (e) {}
  if (!url) {
    try {
      if ($secrets.has('SISTEMA_URL')) url = $secrets.get('SISTEMA_URL') || ''
    } catch (e) {}
  }
  _cacheBase = String(url || '').replace(/\/+$/, '')
  return _cacheBase
}

function _link(tela) {
  var base = _baseUrl()
  return base ? base + tela : ''
}

// ---------- Datas (calendário local, sem fuso; campos são "YYYY-MM-DD") ----------

function _pad(n) {
  return n < 10 ? '0' + n : '' + n
}

// Hoje no fuso de Brasília, como "YYYY-MM-DD" (en-CA = ISO).
function _hojeIso() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
}

function _somaDias(iso, dias) {
  var p = iso.split('-')
  var dt = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])))
  dt.setUTCDate(dt.getUTCDate() + dias)
  return dt.toISOString().slice(0, 10)
}

// Dias de hoje até a data alvo (negativo = já passou).
function _diasAte(iso) {
  var hoje = _hojeIso().split('-')
  var alvo = iso.split('-')
  var t1 = Date.UTC(Number(hoje[0]), Number(hoje[1]) - 1, Number(hoje[2]))
  var t2 = Date.UTC(Number(alvo[0]), Number(alvo[1]) - 1, Number(alvo[2]))
  return Math.round((t2 - t1) / 86400000)
}

// "2025-03-05" -> "05/03/2025"
function _fmtBR(iso) {
  var p = iso.split('-')
  return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso
}

function _rotuloDias(dias) {
  if (dias === 0) return 'hoje'
  if (dias === 1) return 'amanhã'
  if (dias < 0) {
    var n = Math.abs(dias)
    return 'venceu há ' + n + (n === 1 ? ' dia' : ' dias')
  }
  return 'em ' + dias + ' dias'
}

function _rotuloData(iso) {
  return _fmtBR(iso) + ' (' + _rotuloDias(_diasAte(iso)) + ')'
}

function _rotuloPrioridade(p) {
  var mapa = { alta: 'Alta', media: 'Média', baixa: 'Baixa' }
  return mapa[p] || p || '—'
}

function _rotuloStatus(s) {
  var mapa = {
    pendente: 'Pendente',
    em_andamento: 'Em andamento',
    bloqueada: 'Bloqueada',
    certificado: 'Certificado',
    em_processo: 'Em processo',
    vencido: 'Vencido',
    nao_certificado: 'Não certificado',
  }
  return mapa[s] || s || '—'
}

// ---------- Remetente: e-mail da unidade gestora (rpps_info) ----------

function _rppsInfo() {
  if (_cacheRemetente !== null) return _cacheRemetente
  _cacheRemetente = { email: '', unidade: '', ente: '' }
  try {
    var lista = $app.findRecordsByFilter('rpps_info', "id != ''", '', 1, 0)
    if (lista.length > 0) {
      var email = lista[0].getString('email_institucional').trim()
      if (email.indexOf('@') > 0) _cacheRemetente.email = email
      _cacheRemetente.unidade = lista[0].getString('unidade_gestora').trim()
      _cacheRemetente.ente = lista[0].getString('ente_federativo').trim()
    }
  } catch (e) {
    console.log('alertas: não foi possível ler rpps_info: ' + e)
  }
  return _cacheRemetente
}

// Remetente do e-mail: e-mail da unidade gestora; se vazio, o remetente padrão
// configurado no backend (senderAddress do PocketBase).
function _remetente() {
  return _rppsInfo().email || $app.settings().senderAddress || ''
}

// ---------- Envio via $app.newMailClient() ----------

function _enviarEmail(para, assunto, html) {
  var mailer = $app.newMailClient()
  mailer.send(_remetente(), [para], assunto, html, '')
}

// ---------- Corpo do e-mail ----------

function _html(titulo, blocos, rodape) {
  var linhas = ''
  for (var i = 0; i < blocos.length; i++) {
    linhas += "<p style='margin:0 0 10px'>" + blocos[i] + '</p>'
  }
  return (
    "<div style='font-family:Arial,Helvetica,sans-serif;color:#1f2937;max-width:600px'>" +
    "<h2 style='margin:0 0 16px;color:#b45309;font-size:18px'>" +
    titulo +
    '</h2>' +
    linhas +
    "<p style='margin:16px 0 0;padding-top:12px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px'>" +
    rodape +
    '</p></div>'
  )
}

// Rodapé com aviso LGPD: responsável pelo tratamento + canal do titular.
// "tela" aponta para a tela do sistema citada no link (default /tarefas).
function _rodape(tela) {
  var info = _rppsInfo()
  var nome = info.unidade || info.ente || 'Pró-Gestão RPPS'
  var html = 'Mensagem automática do Sistema de Pró-Gestão RPPS — ' + nome + '. '
  var link = _link(tela || '/tarefas')
  if (link) html += 'Acesse o sistema em ' + link
  html +=
    '<br><br>Você recebe esta mensagem por integrar a equipe, o conselho ou a auditoria ' +
    'do RPPS no sistema. Os seus dados pessoais (nome, e-mail e função) são tratados ' +
    'pela unidade gestora <strong>' +
    nome +
    '</strong>'
  if (info.email) html += ' (' + info.email + ')'
  html +=
    ', responsável pelo tratamento, para a gestão do Programa Pró-Gestão RPPS. ' +
    'Conforme a Lei nº 13.709/2018 (LGPD), você pode ver e corrigir os seus dados no ' +
    'menu &quot;Meus Dados&quot; do sistema, e solicitar acesso, correção, atualização ' +
    'ou exclusão pelo e-mail da unidade gestora informado acima.'
  return html
}

// ---------- Deduplicação (coleção notificacoes_enviadas) ----------

function _jaEnviado(janela, tarefaId, certId, etapaId) {
  var filtro = "janela = '" + janela + "'"
  if (tarefaId) filtro += " && tarefa = '" + tarefaId + "'"
  if (certId) filtro += " && certificacao = '" + certId + "'"
  if (etapaId) filtro += " && etapa_auditoria = '" + etapaId + "'"
  var registros = $app.findRecordsByFilter('notificacoes_enviadas', filtro, '', 1, 0)
  return registros.length > 0
}

function _registrar(janela, destinatario, tarefaId, certId, usuarioId, etapaId) {
  var col = $app.findCollectionByNameOrId('notificacoes_enviadas')
  var r = new Record(col)
  r.set('janela', janela)
  r.set('destinatario', destinatario)
  if (tarefaId) r.set('tarefa', tarefaId)
  if (certId) r.set('certificacao', certId)
  if (etapaId) r.set('etapa_auditoria', etapaId)
  if (usuarioId) r.set('registrado_por', usuarioId)
  r.set('enviado_em', new Date().toISOString())
  $app.save(r)
}

// ---------- Destinatários ----------

function _emailDeUsuario(usuario) {
  if (!usuario) return ''
  try {
    var email = usuario.getString('email').trim()
    return email.indexOf('@') > 0 ? email : ''
  } catch (e) {
    return ''
  }
}

// Destinatário de uma tarefa: responsavel_id → users.email; sem id, resolve o
// usuário pelo responsavel_nome (trim + lowercase), como o app faz.
function _destinatarioTarefa(tarefa, usuariosPorNome) {
  var rid = tarefa.getString('responsavel_id')
  if (rid) {
    try {
      var email = _emailDeUsuario($app.findRecordById('users', rid))
      if (email) return email
    } catch (e) {}
  }
  var nome = tarefa.getString('responsavel_nome').trim().toLowerCase()
  if (nome && usuariosPorNome[nome]) return _emailDeUsuario(usuariosPorNome[nome])
  return ''
}

// Destinatário de uma certificação: usuário cujo nome bate com nome_dirigente.
function _destinatarioCert(cert, usuariosPorNome) {
  var nome = cert.getString('nome_dirigente').trim().toLowerCase()
  if (nome && usuariosPorNome[nome]) return _emailDeUsuario(usuariosPorNome[nome])
  return ''
}

// ---------- Varredura ----------

function _usuariosPorNome() {
  var mapa = {}
  try {
    var todos = $app.findRecordsByFilter('users', "id != ''", '', 500, 0)
    for (var i = 0; i < todos.length; i++) {
      mapa[todos[i].getString('name').trim().toLowerCase()] = todos[i]
    }
  } catch (e) {}
  return mapa
}

// Tarefas não concluídas com prazo até hoje+7 (inclui todas as vencidas).
function _tarefasAlertaveis(hoje, limite) {
  return $app.findRecordsByFilter(
    'tarefas',
    "prazo != '' && prazo <= '" + limite + "' && status != 'concluida'",
    'prazo',
    0,
    0,
  )
}

// Certificações com validade até hoje+90 (inclui vencidas).
function _certsAlertaveis(limite) {
  return $app.findRecordsByFilter(
    'certificacoes_dirigentes',
    "data_validade != '' && data_validade <= '" + limite + "'",
    'data_validade',
    0,
    0,
  )
}

// ---------- Execução ----------

function _enviarAlerta(janela, destinatario, assunto, html, tarefaId, certId, usuarioId, etapaId) {
  if (!destinatario) return false // sem e-mail válido: pula sem quebrar
  if (_jaEnviado(janela, tarefaId, certId, etapaId)) return false
  try {
    _enviarEmail(destinatario, assunto, html)
  } catch (e) {
    console.log('alertas: falha ao enviar para ' + destinatario + ': ' + e)
    return false // não registra: tenta de novo amanhã
  }
  try {
    _registrar(janela, destinatario, tarefaId, certId, usuarioId, etapaId)
  } catch (e) {
    console.log('alertas: falha ao registrar envio (' + janela + '): ' + e)
  }
  return true
}

function _alertarTarefas() {
  var hoje = _hojeIso()
  var limite = _somaDias(hoje, 7)
  var usuarios = _usuariosPorNome()
  var tarefas = _tarefasAlertaveis(hoje, limite)
  var enviados = 0

  for (var i = 0; i < tarefas.length; i++) {
    var t = tarefas[i]
    var prazo = t.getString('prazo')
    var dias = _diasAte(prazo)
    if (dias > 7) continue // só vencida (dias < 0) ou vencendo em 0..7 dias

    var vencida = dias < 0
    var janela = vencida ? 'tarefa_vencida' : 'tarefa_7_dias'
    var destinatario = _destinatarioTarefa(t, usuarios)
    if (!destinatario) {
      console.log(
        "alertas: tarefa '" + t.getString('titulo') + "' sem e-mail de responsável — pulada",
      )
      continue
    }

    var acao = ''
    try {
      var acaoId = t.getString('acao_id')
      if (acaoId) acao = $app.findRecordById('progestao_acoes', acaoId).getString('numero')
    } catch (e) {}

    var assunto =
      '[Pró-Gestão RPPS] Tarefa ' +
      (vencida ? 'vencida' : 'vencendo ' + _rotuloDias(dias)) +
      ': ' +
      t.getString('titulo')

    var link = _link('/tarefas')
    var linkHtml = link ? " <a href='" + link + "'>Abrir no sistema</a>" : ''
    var html = _html(
      vencida ? '⏰ Tarefa com prazo vencido' : '🔔 Tarefa vencendo em breve',
      [
        '<strong>Tarefa:</strong> ' + t.getString('titulo'),
        '<strong>Prazo:</strong> ' + _rotuloData(prazo),
        '<strong>Status:</strong> ' +
          _rotuloStatus(t.getString('status')) +
          ' &nbsp;•&nbsp; <strong>Prioridade:</strong> ' +
          _rotuloPrioridade(t.getString('prioridade')),
        acao ? '<strong>Ação do programa:</strong> ' + acao : '',
        t.getString('descricao') ? '<strong>Detalhes:</strong> ' + t.getString('descricao') : '',
        'Você está recebendo este aviso por ser responsável por esta tarefa. ' + linkHtml,
      ].filter(Boolean),
      _rodape('/tarefas'),
    )

    if (_enviarAlerta(janela, destinatario, assunto, html, t.getString('id'), '', '')) enviados++
  }
  return { total: tarefas.length, enviados: enviados }
}

function _alertarCertificacoes() {
  var hoje = _hojeIso()
  var limite = _somaDias(hoje, 90)
  var usuarios = _usuariosPorNome()
  var certs = _certsAlertaveis(limite)
  var enviados = 0

  for (var i = 0; i < certs.length; i++) {
    var c = certs[i]
    var validade = c.getString('data_validade')
    var dias = _diasAte(validade)

    // Janelas: vencida, ou cruzando 90/60/30 dias restantes.
    var janelas = []
    if (dias < 0) janelas.push('cert_vencida')
    if (dias >= 0 && dias <= 90) janelas.push('cert_90_dias')
    if (dias >= 0 && dias <= 60) janelas.push('cert_60_dias')
    if (dias >= 0 && dias <= 30) janelas.push('cert_30_dias')
    if (janelas.length === 0) continue

    var dirigente = c.getString('nome_dirigente')
    var destinatario = _destinatarioCert(c, usuarios)
    if (!destinatario) {
      console.log("alertas: certificação de '" + dirigente + "' sem usuário com e-mail — pulada")
      continue
    }

    for (var j = 0; j < janelas.length; j++) {
      var janela = janelas[j]
      var vencida = janela === 'cert_vencida'
      var limiteTxt = { cert_90_dias: '90', cert_60_dias: '60', cert_30_dias: '30' }[janela]

      var assunto = vencida
        ? '[Pró-Gestão RPPS] Certificação vencida: ' + dirigente
        : '[Pró-Gestão RPPS] Certificação de ' + dirigente + ' vence em até ' + limiteTxt + ' dias'

      var link = _link('/certificacoes')
      var linkHtml = link ? " <a href='" + link + "'>Abrir no sistema</a>" : ''
      var html = _html(
        vencida ? '⏰ Certificação profissional vencida' : '🔔 Certificação profissional a vencer',
        [
          '<strong>Dirigente:</strong> ' + dirigente,
          '<strong>Cargo:</strong> ' + c.getString('cargo'),
          '<strong>Órgão:</strong> ' + c.getString('orgao_vinculo'),
          '<strong>Certificação:</strong> ' +
            c.getString('tipo_certificacao') +
            (c.getString('entidade_certificadora')
              ? ' — ' + c.getString('entidade_certificadora')
              : ''),
          '<strong>Validade:</strong> ' + _rotuloData(validade),
          vencida
            ? 'A certificação está vencida e precisa ser renovada para manter a exigência do Pró-Gestão.'
            : 'Faltam ' +
              dias +
              ' dias para o vencimento. Providencie a renovação dentro do prazo.',
          linkHtml,
        ].filter(Boolean),
        _rodape('/certificacoes'),
      )

      if (_enviarAlerta(janela, destinatario, assunto, html, '', c.getString('id'), '')) enviados++
    }
  }
  return { total: certs.length, enviados: enviados }
}

// ---------- Auditoria: prorrogações (prazo adicional de regularização) ----------

// Etapas não conformes com prazo de regularização até hoje+7 (inclui vencidas).
function _prorrogacoesAlertaveis(limite) {
  return $app.findRecordsByFilter(
    'auditoria_etapas',
    "prazo_regularizacao != '' && prazo_regularizacao <= '" +
      limite +
      "' && status_verificacao = 'nao_conforme'",
    'prazo_regularizacao',
    0,
    0,
  )
}

// Destinatário da prorrogação: o auditor da etapa; sem ele, todos os
// usuários de auditoria (auditor/admin/gestão) com e-mail válido.
function _destinatariosAuditoria(etapa, todosUsuarios) {
  var destinatarios = []
  var auditorId = etapa.getString('auditor')
  if (auditorId) {
    try {
      var email = _emailDeUsuario($app.findRecordById('users', auditorId))
      if (email) return [email]
    } catch (e) {}
  }
  for (var i = 0; i < todosUsuarios.length; i++) {
    var u = todosUsuarios[i]
    var papel = u.getString('role')
    if (papel !== 'auditor' && papel !== 'admin' && papel !== 'gestao') continue
    var emailU = _emailDeUsuario(u)
    if (emailU && destinatarios.indexOf(emailU) === -1) destinatarios.push(emailU)
  }
  return destinatarios
}

function _alertarAuditoria() {
  var hoje = _hojeIso()
  var limite = _somaDias(hoje, 7)
  var etapas = _prorrogacoesAlertaveis(limite)
  var todosUsuarios = $app.findRecordsByFilter('users', "id != ''", '', 500, 0)
  var enviados = 0

  for (var i = 0; i < etapas.length; i++) {
    var e = etapas[i]
    var prazo = e.getString('prazo_regularizacao')
    var dias = _diasAte(prazo)
    if (dias > 7) continue // só vencida (dias < 0) ou vencendo em 0..7 dias

    var vencida = dias < 0
    var destinatarios = _destinatariosAuditoria(e, todosUsuarios)
    if (destinatarios.length === 0) {
      console.log(
        "alertas: etapa de auditoria '" + e.getString('parametro') + "' sem destinatário — pulada",
      )
      continue
    }

    // Título do parâmetro: parâmetro da etapa; sem texto, o número da ação.
    var tituloParam = e.getString('parametro').trim()
    if (!tituloParam) {
      try {
        tituloParam = $app
          .findRecordById('progestao_acoes', e.getString('acao'))
          .getString('titulo')
      } catch (err) {}
    }

    var assunto =
      '[Pró-Gestão RPPS] Auditoria: regularização ' +
      (vencida ? 'vencida' : 'vencendo ' + _rotuloDias(dias)) +
      ' — ' +
      tituloParam

    var link = _link('/auditoria')
    var linkHtml = link ? " <a href='" + link + "'>Abrir no sistema</a>" : ''
    var html = _html(
      vencida
        ? '⏰ Prazo de regularização vencido na auditoria'
        : '🔔 Regularização de auditoria a vencer',
      [
        '<strong>Parâmetro verificado:</strong> ' + tituloParam,
        '<strong>Situação:</strong> Não conforme',
        '<strong>Nova data de reavaliação:</strong> ' + _rotuloData(prazo),
        e.getString('motivo_prorrogacao')
          ? '<strong>Motivo da prorrogação:</strong> ' + e.getString('motivo_prorrogacao')
          : '',
        e.getString('observacao')
          ? '<strong>Observações:</strong> ' + e.getString('observacao')
          : '',
        vencida
          ? 'O prazo adicional para regularização venceu. Reavalie a etapa no módulo de Auditoria.'
          : 'O prazo adicional para regularização termina em ' +
            dias +
            ' dias. Reavalie a etapa no módulo de Auditoria.',
        linkHtml,
      ].filter(Boolean),
      _rodape('/auditoria'),
    )

    for (var j = 0; j < destinatarios.length; j++) {
      if (
        _enviarAlerta(
          'auditoria_prorrogacao',
          destinatarios[j],
          assunto,
          html,
          '',
          '',
          '',
          e.getString('id'),
        )
      )
        enviados++
    }
  }
  return { total: etapas.length, enviados: enviados }
}

// Ponto de entrada: chamado pelo cron e pelo endpoint de teste manual.
function executar() {
  var inicio = new Date().getTime()
  var remetente = _remetente()
  if (!remetente) {
    console.log(
      'alertas: nenhum remetente configurado (rpps_info sem e-mail e sem senderAddress) — job encerrado',
    )
    return {
      tarefas: { total: 0, enviados: 0 },
      certificacoes: { total: 0, enviados: 0 },
      auditoria: { total: 0, enviados: 0 },
    }
  }

  var resTarefas, resCerts, resAuditoria
  try {
    resTarefas = _alertarTarefas()
  } catch (e) {
    console.log('alertas: erro no bloco de tarefas: ' + e)
    resTarefas = { total: 0, enviados: 0 }
  }
  try {
    resCerts = _alertarCertificacoes()
  } catch (e) {
    console.log('alertas: erro no bloco de certificações: ' + e)
    resCerts = { total: 0, enviados: 0 }
  }
  try {
    resAuditoria = _alertarAuditoria()
  } catch (e) {
    console.log('alertas: erro no bloco de auditoria: ' + e)
    resAuditoria = { total: 0, enviados: 0 }
  }

  console.log(
    'alertas: remetente=' +
      remetente +
      ' | tarefas: ' +
      resTarefas.enviados +
      ' e-mail(s) de ' +
      resTarefas.total +
      ' candidata(s)' +
      ' | certificações: ' +
      resCerts.enviados +
      ' e-mail(s) de ' +
      resCerts.total +
      ' candidata(s)' +
      ' | auditoria: ' +
      resAuditoria.enviados +
      ' e-mail(s) de ' +
      resAuditoria.total +
      ' candidata(s)' +
      ' | ' +
      (new Date().getTime() - inicio) +
      'ms',
  )
  return { tarefas: resTarefas, certificacoes: resCerts, auditoria: resAuditoria }
}

// Este arquivo é uma BIBLIOTECA: a lógica toda fica em funções top-level e o
// registro do cron/endpoint mora em registrar_alertas.js (callbacks do JSVM do
// PocketBase rodam em outra VM e não enxergam declarações top-level deste
// arquivo — o padrão é chamá-los via require(__hooks + '/alertas_prazos.js')).
module.exports = { executar: executar }
