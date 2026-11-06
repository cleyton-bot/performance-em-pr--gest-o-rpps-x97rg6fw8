// Documento HTML do Relatório Final de Auditoria — impressão/download
// (mesmo padrão visual dos documentos gerados em ModelosAnexos).
//
// O modelo de avaliação é a ESCALA DE ADERÊNCIA I–IV do Pró-Gestão: cada
// etapa do snapshot traz o nível de aderência atribuído pelo auditor. Os
// campos status/nota são legados e só aparecem em relatórios emitidos antes
// da mudança de modelo — nunca em relatórios novos.
import type { AuditoriaRelatorio, Parecer, StatusVerificacao } from '@/services/auditoria'
import { ROTULO_PARECER, ROTULO_NIVEL_CURTO, type NivelAderencia } from '@/lib/auditoria'

const ROTULO_STATUS: Record<StatusVerificacao, string> = {
  pendente: 'Pendente',
  conforme: 'Conforme',
  parcialmente_conforme: 'Parcialmente conforme',
  nao_conforme: 'Não conforme',
}

const NIVEIS: NivelAderencia[] = ['I', 'II', 'III', 'IV']

interface EtapaSnapshot {
  numero: string
  titulo: string
  dimensao: string
  obrigatoria: boolean
  nivelAderencia?: string | null
  status?: StatusVerificacao
  nota?: number | null
  observacao: string
  prazoRegularizacao: string
  motivoProrrogacao: string
}

function lerJson<T>(valor: string | undefined, padrao: T): T {
  try {
    const v = valor ? JSON.parse(valor) : null
    return (v ?? padrao) as T
  } catch {
    return padrao
  }
}

function escapar(texto: unknown): string {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function dataBonita(valor?: string): string {
  if (!valor) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [a, m, d] = valor.split('-')
    return `${d}/${m}/${a}`
  }
  const dt = new Date(valor)
  return Number.isNaN(dt.getTime()) ? valor : dt.toLocaleDateString('pt-BR')
}

function prazoTxt(e: EtapaSnapshot): string {
  if (!e.prazoRegularizacao) return ''
  const motivo = e.motivoProrrogacao ? ` — ${escapar(e.motivoProrrogacao)}` : ''
  return `Regularização até ${dataBonita(e.prazoRegularizacao)}${motivo}`
}

// Situação da etapa em texto: nível de aderência (modelo atual); em
// relatórios antigos, sem nível no snapshot, cai para o rótulo do status.
function situacaoTxt(e: EtapaSnapshot): string {
  const n = (e.nivelAderencia || '') as NivelAderencia
  if (NIVEIS.includes(n)) return ROTULO_NIVEL_CURTO[n]
  return ROTULO_STATUS[(e.status || 'pendente') as StatusVerificacao]
}

export function relatorioAuditoriaHtml(rel: AuditoriaRelatorio): string {
  const porDimensao = lerJson<
    { nome: string; percentual: number; total: number; prorrogadas?: number }[]
  >(rel.por_dimensao, [])
  const etapas = lerJson<EtapaSnapshot[]>(rel.resumo_etapas, [])

  const linhas = etapas
    .map(
      (e) => `<tr>
        <td>${escapar(e.numero)}</td>
        <td>${escapar(e.titulo)}${
          e.obrigatoria ? ' <span style="color:#b91c1c;font-weight:bold">(Obrigatória)</span>' : ''
        }</td>
        <td>${escapar(situacaoTxt(e))}</td>
        <td>${escapar(e.observacao || '')}</td>
        <td>${prazoTxt(e)}</td>
      </tr>`,
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="utf-8">
      <title>Relatório Final de Auditoria</title>
      <style>
        body { font-family: 'Times New Roman', serif; padding: 40px; color: #111; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #222; padding-bottom: 15px; margin-bottom: 30px; }
        .title { font-size: 18px; font-weight: bold; text-transform: uppercase; margin-top: 10px; }
        .subtitle { font-size: 14px; color: #444; }
        .content { margin-top: 20px; font-size: 14px; }
        .field-group { margin-bottom: 10px; }
        .label { font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
        th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; vertical-align: top; }
        th { background: #eee; }
        .signatures { margin-top: 80px; display: flex; justify-content: space-around; text-align: center; }
        .sign-line { border-top: 1px solid #111; width: 250px; padding-top: 5px; font-size: 12px; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h3>MINISTÉRIO DA PREVIDÊNCIA SOCIAL • SECRETARIA DE REGIME PRÓPRIO (SPREV)</h3>
        <div class="title">Relatório Final de Auditoria da Certificação</div>
        <div class="subtitle">Programa Pró-Gestão RPPS • Manual 4.2 • Escala de aderência I–IV</div>
      </div>
      <div class="content">
        <div class="field-group"><span class="label">Data do relatório:</span> ${dataBonita(rel.data_relatorio)}</div>
        <div class="field-group"><span class="label">Auditor responsável:</span> ${escapar(rel.expand?.auditor?.name || '—')}</div>
        <div class="field-group"><span class="label">Parecer:</span> ${escapar(rel.parecer ? ROTULO_PARECER[rel.parecer as Parecer] : '—')}</div>
        <div class="field-group"><span class="label">Aderência geral da auditoria:</span> ${rel.pontuacao_geral ?? 0}%</div>
        <div class="field-group">
          <span class="label">Etapas verificadas:</span> ${rel.total_etapas ?? 0} —
          ${rel.conformes ?? 0} nos níveis III–IV, ${rel.parciais ?? 0} no nível II,
          ${rel.nao_conformes ?? 0} no nível I (em regularização)
        </div>
        <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">
        <h4>Aderência por dimensão</h4>
        <ul>
          ${porDimensao
            .map(
              (d) =>
                `<li><strong>${escapar(d.nome)}:</strong> ${d.percentual}% (${d.total} parâmetro(s)${
                  d.prorrogadas ? `, ${d.prorrogadas} em regularização` : ''
                })</li>`,
            )
            .join('')}
        </ul>
        <h4>Situação de cada etapa verificada</h4>
        <table>
          <thead>
            <tr>
              <th>Nº</th><th>Parâmetro (ação do programa)</th><th>Nível de aderência</th>
              <th>Observações</th><th>Prorrogação / regularização</th>
            </tr>
          </thead>
          <tbody>${linhas}</tbody>
        </table>
        <h4>Observações gerais</h4>
        <p style="white-space: pre-wrap;">${escapar(rel.observacoes_gerais || '—')}</p>
      </div>
      <div class="signatures">
        <div>
          <div class="sign-line">Auditor Responsável</div>
        </div>
        <div>
          <div class="sign-line">Dirigente da Unidade Gestora do RPPS</div>
        </div>
      </div>
      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `
}

// Mantido para compatibilidade: gera somente o corpo da tabela de etapas.
export function relatorioEtapasHtml(etapas: EtapaSnapshot[]): string {
  return etapas
    .map(
      (e) => `<tr>
        <td>${escapar(e.numero)}</td>
        <td>${escapar(e.titulo)}</td>
        <td>${escapar(situacaoTxt(e))}</td>
        <td>${escapar(e.observacao || '')}</td>
        <td>${prazoTxt(e)}</td>
      </tr>`,
    )
    .join('')
}
