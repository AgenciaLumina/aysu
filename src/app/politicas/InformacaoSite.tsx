import type { ReactNode } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export function InformacaoSite({ titulo, children }: { titulo: string; children: ReactNode }) {
    return (
        <>
            <Header variant="solid" />
            <main className="min-h-screen bg-[#fdfbf8] px-6 pb-16 pt-28 text-[#2a2a2a]">
                <article className="mx-auto max-w-3xl">
                    <Link href="/eventos" className="text-sm font-medium text-[#795139] underline">
                        Voltar para Eventos
                    </Link>
                    <h1 className="mb-8 mt-6 font-serif text-3xl font-bold md:text-4xl">{titulo}</h1>
                    <div className="space-y-5 leading-relaxed">{children}</div>
                </article>
            </main>
            <Footer />
        </>
    )
}
