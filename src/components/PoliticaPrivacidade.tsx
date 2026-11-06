import { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ShieldCheck } from 'lucide-react'

/**
 * Política de Privacidade — Lei nº 13.709/2018 (LGPD).
 *
 * Usada como um dialog acionável de dois lugares:
 *  - tela de login (rodapé, sem exigir autenticação);
 *  - menu lateral e tela "Meus Dados" (usuário autenticado).
 */

const SECOES: { titulo: string; paragrafos: string[] }[] = [
  {
    titulo: '1. Quem trata os seus dados',
    paragrafos: [
      'Este sistema é operado pela unidade gestora do RPPS (Regime Próprio de Previdência Social) que o utiliza, identificada na tela inicial e nos e-mails enviados pelo sistema. A unidade gestora é a responsável pelo tratamento dos dados pessoais aqui registrados.',
      'Dúvidas sobre os dados, pedidos de acesso, correção ou eliminação podem ser dirigidos ao administrador do sistema na unidade gestora, pelos canais oficiais informados no rodapé dos e-mails recebidos.',
    ],
  },
  {
    titulo: '2. Quais dados são coletados',
    paragrafos: [
      'Dados de cadastro da equipe: nome, e-mail (usado também como login), cargo/função, vínculo institucional e telefone, quando informado.',
      'Dados de dirigentes: nome e cargo de quem participa das certificações exigidas pelo programa Pró-Gestão.',
      'Dados de uso do sistema: tarefas criadas e responsáveis atribuídos, observações de auditoria e registro de envio das notificações automáticas.',
      'O sistema não coleta dados sensíveis (origem racial, religião, saúde, biometria etc.) nem dados de crianças e adolescentes.',
    ],
  },
  {
    titulo: '3. Para que os dados são usados',
    paragrafos: [
      'Gerenciar o programa Pró-Gestão: acompanhar metas, ações, tarefas e a agenda da equipe.',
      'Controlar prazos e a validade das certificações de dirigentes.',
      'Realizar auditorias internas com escala de aderência e gerar os respectivos relatórios.',
      'Enviar alertas automáticos por e-mail sobre prazos, tarefas vencidas e prorrogações.',
    ],
  },
  {
    titulo: '4. Base legal do tratamento',
    paragrafos: [
      'O tratamento se sustenta na execução de políticas públicas e no exercício de atribuições da administração pública (art. 7º, III, e art. 23 da LGPD), voltado à gestão do regime próprio de previdência dos servidores.',
      'Para o envio dos alertas automáticos por e-mail, aplica-se também o legítimo interesse da administração em manter a equipe informada sobre os próprios prazos e encargos (art. 7º, IX).',
    ],
  },
  {
    titulo: '5. Quem pode ver os dados',
    paragrafos: [
      'O acesso é restrito aos usuários autenticados do sistema, conforme o nível de cada um: Administrador, Gestão, Técnico, Conselheiro (consulta) e Auditor.',
      'Usuários com papel de consulta veem apenas o que é necessário à sua função; nomes e e-mails de colegas da equipe não ficam expostos fora dos contextos de trabalho (tarefas, agenda, certificações e cadastro da equipe).',
      'Os registros de destinatários das notificações automáticas ficam visíveis apenas a Administrador e Gestão. Senhas de acesso nunca são exibidas ou listadas.',
    ],
  },
  {
    titulo: '6. Por quanto tempo os dados são mantidos',
    paragrafos: [
      'Os dados são mantidos enquanto durar a participação da pessoa na equipe do programa e pelo prazo necessário à prestação de contas e à auditoria do regime próprio.',
      'Excluída a conta, o cadastro da pessoa deixa de existir; os registros de trabalho (tarefas, certificações e auditorias) permanecem para fins de histórico e prestação de contas, sem o acesso da pessoa ao sistema.',
    ],
  },
  {
    titulo: '7. Seus direitos como titular',
    paragrafos: [
      'A qualquer momento você pode, dentro do sistema, ver e corrigir os seus dados de cadastro (nome, e-mail e telefone) na tela "Meus Dados", alterar a sua senha e excluir a sua própria conta.',
      'Pode ainda solicitar ao administrador da unidade gestora: confirmação de quais dados seus existem no sistema, correção de dados incompletos ou desatualizados, eliminação de dados tratados com base em consentimento e informação sobre com quem os dados foram compartilhados.',
      'Pedidos são respondidos em formato simplificado ou por declaração clara, nos prazos da LGPD. Você também pode peticionar à Autoridade Nacional de Proteção de Dados (ANPD) em caso de entendimento de violação.',
    ],
  },
  {
    titulo: '8. Segurança',
    paragrafos: [
      'O acesso ao sistema é feito por login individual com senha, transmitida e armazenada de forma criptografada. Cada usuário responde pela confidencialidade da própria senha.',
      'A troca de senha e a exclusão da conta exigem a confirmação da senha atual, para impedir uso indevido de sessões abertas.',
    ],
  },
]

export function DialogPoliticaPrivacidade({
  children,
  largura,
}: {
  children: ReactNode
  largura?: string
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className={largura || 'max-w-2xl'}>
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            Política de Privacidade — Pró-Gestão RPPS
          </DialogTitle>
          <DialogDescription className="text-xs">
            Lei nº 13.709/2018 (LGPD) • Resumo em linguagem simples de como este sistema trata dados
            pessoais.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-3">
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            {SECOES.map((secao) => (
              <section key={secao.titulo}>
                <h3 className="font-semibold text-slate-900 text-[13px] mb-1">{secao.titulo}</h3>
                {secao.paragrafos.map((p, i) => (
                  <p key={i} className="mb-1.5">
                    {p}
                  </p>
                ))}
              </section>
            ))}
            <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">
              Documento de transparência do sistema Pró-Gestão RPPS. Este resumo não substitui a
              legislação; em caso de divergência, prevalece a Lei nº 13.709/2018.
            </p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
