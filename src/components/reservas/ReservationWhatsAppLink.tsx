'use client'

import { Mail } from 'lucide-react'
import type { MouseEvent } from 'react'

const whatsappUrl = 'https://wa.me/5512982896301'
const reservationNameKey = (id: string) => `aysu:reservation-name:${id}`

export function rememberReservationName(id: string, name: string) {
    try {
        sessionStorage.setItem(reservationNameKey(id), name.replace(/\s+/g, ' ').trim())
    } catch {
        // The draft asks for the name when browser storage is unavailable.
    }
}

function proofUrl(summary: string, name = '[informe o nome usado na reserva]') {
    const message = `Olá! Quero enviar o comprovante do Pix da minha reserva.\n\n*Cliente:* ${name}\n${summary}`
    return `${whatsappUrl}?text=${encodeURIComponent(message)}`
}

export function ReservationWhatsAppLink({ proof }: { proof: { id: string; summary: string } | null }) {
    function addCustomerName(event: MouseEvent<HTMLAnchorElement>) {
        if (!proof) return

        try {
            const name = sessionStorage.getItem(reservationNameKey(proof.id))
            if (name) event.currentTarget.href = proofUrl(proof.summary, name)
        } catch {
            // Keep the original link when browser storage is unavailable.
        }
    }

    return (
        <a href={proof ? proofUrl(proof.summary) : whatsappUrl} onClick={addCustomerName} target="_blank" rel="noopener noreferrer" className="mb-6 flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#17693c] px-4 py-3 font-semibold !text-white transition-colors hover:bg-[#12522f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17693c]">
            <Mail className="h-5 w-5 shrink-0" />
            <span>{proof ? 'Enviar comprovante no WhatsApp' : 'Falar com a equipe no WhatsApp'}</span>
        </a>
    )
}
