const EVENT_TIME_ZONE = 'America/Sao_Paulo'

export function eventQuoteToday(now = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: EVENT_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(now)
    return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-')
}

export function eventQuoteDateError(value: unknown, today = eventQuoteToday()): string | null {
    if (value === undefined || value === '') return null
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return 'Informe uma data válida ou deixe o campo em branco.'
    }
    const candidate = new Date(value + 'T00:00:00Z')
    if (Number.isNaN(candidate.getTime()) || candidate.toISOString().slice(0, 10) !== value) {
        return 'Informe uma data válida ou deixe o campo em branco.'
    }
    return value < today ? 'A data do evento não pode estar no passado.' : null
}
