import type { Metadata } from 'next'
import { InformacaoSite } from '../InformacaoSite'

export const metadata: Metadata = { title: 'Privacidade no formulário de eventos | Aysú Beach Lounge' }

export default function PrivacidadePage() {
    return (
        <InformacaoSite titulo="Privacidade no formulário de eventos">
            <p>Este aviso explica o que acontece com as informações que você envia ao pedir um orçamento na página Faça seu Evento.</p>
            <h2 className="text-xl font-semibold">Quais informações são enviadas?</h2>
            <p>O formulário pede nome, e-mail, telefone e tipo de evento. Você também pode informar a data prevista, o número de convidados e uma mensagem. Evite incluir documentos pessoais ou outros dados que não sejam necessários para o orçamento.</p>
            <h2 className="text-xl font-semibold">Para que servem?</h2>
            <p>As informações do formulário são encaminhadas por e-mail para que a equipe possa analisar seu pedido e entrar em contato sobre o evento. O serviço de envio de e-mail e a equipe que dá suporte ao site podem participar desse encaminhamento.</p>
            <h2 className="text-xl font-semibold">Dúvidas sobre seus dados</h2>
            <p>Para pedir informações sobre os dados enviados ou exercer seus direitos de privacidade, fale com o Aysú Beach Lounge pelo e-mail{' '}
                <a className="text-[#795139] underline break-all" href="mailto:aysubeachlounge@gmail.com">aysubeachlounge@gmail.com</a>.
            </p>
        </InformacaoSite>
    )
}
