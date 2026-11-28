import type { Metadata } from 'next'
import Link from 'next/link'
import { InformacaoSite } from '../InformacaoSite'

export const metadata: Metadata = { title: 'Como funciona o pedido de orçamento | Aysú Beach Lounge' }

export default function TermosPage() {
    return (
        <InformacaoSite titulo="Como funciona o pedido de orçamento">
            <p>A página Faça seu Evento apresenta o espaço e permite enviar um pedido de orçamento. O envio do formulário não reserva a data e não gera cobrança.</p>
            <p>Antes de confirmar um evento, consulte a equipe do Aysú sobre disponibilidade, serviços e valores para a data e o número de convidados pretendidos.</p>
            <p>Veja como tratamos as informações do formulário no <Link className="text-[#795139] underline" href="/politicas/privacidade">aviso de privacidade</Link>.</p>
            <p>Para reservas de bangalôs, consulte a <Link className="text-[#795139] underline" href="/politicas/cancelamento">Política de Cancelamento</Link>.</p>
        </InformacaoSite>
    )
}
