import { commercialConditionsSchema } from './reservation-commercial'
import { PHONE_WITH_AREA_CODE } from './utils'
// AISSU Beach Lounge - Validações Zod
// Schemas de validação para todas as APIs

import { z } from 'zod'

function isHttpUrl(value: string): boolean {
    try {
        const parsed = new URL(value)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
        return false
    }
}

const mediaUrlOrPathSchema = z
    .string()
    .trim()
    .refine((value) => value.startsWith('/') || isHttpUrl(value), {
        message: 'URL inválida. Use um caminho "/..." ou URL http(s).',
    })

const optionalMediaUrlOrPathSchema = z.union([mediaUrlOrPathSchema, z.literal(''), z.null()]).optional()

const cabinCategorySchema = z.preprocess(
    (value) => {
        if (typeof value === 'string' && value.toUpperCase() === 'ESPREGUICADEIRA') {
            return 'MESA'
        }
        return value
    },
    z.enum(['CABANA', 'MESA', 'LOUNGE', 'VIP'])
)

const cabinVisibilityStatusSchema = z.enum(['AVAILABLE', 'UNAVAILABLE', 'HIDDEN']).default('AVAILABLE')

// ============================================================
// AUTH
// ============================================================

export const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

export const registerSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
    name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
    phone: z.string().optional(),
    role: z.enum(['ADMIN', 'MANAGER', 'CASHIER', 'CHEF', 'BARISTA', 'STAFF']).default('STAFF'),
})

// ============================================================
// CABINS
// ============================================================

export const cabinGallerySchema = z.array(z.object({
    imageUrl: mediaUrlOrPathSchema,
    caption: z.string().trim().max(160, 'Use até 160 caracteres na legenda').default(''),
})).max(20, 'Use até 20 fotos por espaço').refine(
    images => new Set(images.map(image => image.imageUrl)).size === images.length,
    'A galeria contém fotos repetidas',
)

export const createCabinSchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    slug: z.string().trim().min(1, 'Slug é obrigatório').optional(),
    capacity: z.number().int().positive('Capacidade deve ser positiva'),
    units: z.number().int().positive('Quantidade deve ser positiva').default(1),
    pricePerHour: z.number().positive('Preço deve ser positivo'),
    description: z.string().optional(),
    imageUrl: optionalMediaUrlOrPathSchema,
    galleryImages: cabinGallerySchema.optional(),
    category: cabinCategorySchema.default('CABANA'),
    visibilityStatus: cabinVisibilityStatusSchema.optional(),
})

export const updateCabinSchema = createCabinSchema.partial().extend({
    // Zod 4 applies nested defaults even inside partial objects. A photo-only
    // PATCH must not reset inventory, category or visibility to create defaults.
    units: z.number().int().positive('Quantidade deve ser positiva').optional(),
    category: cabinCategorySchema.optional(),
    visibilityStatus: z.enum(['AVAILABLE', 'UNAVAILABLE', 'HIDDEN']).optional(),
    isActive: z.boolean().optional(),
})

// ============================================================
// RESERVATIONS
// ============================================================

export const createReservationSchema = z.object({
    cabinId: z.string().min(1, 'Cabin ID or Slug is required'),
    customerName: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
    customerEmail: z.string().email('Email inválido'),
    customerPhone: z.string({ error: 'Informe o telefone/WhatsApp com DDD.' })
        .trim()
        .regex(PHONE_WITH_AREA_CODE, 'Informe um telefone/WhatsApp com DDD (ex.: (11) 99999-9999).'),
    customerDocument: z.string().optional(),
    notes: z.string().optional(), // Added this line as per instruction
    checkIn: z.string().or(z.date()),
    checkOut: z.string().or(z.date()),
    totalPrice: z.number().nonnegative().optional(), // Compared to the server quote; never used as the source of price.
    source: z.enum(['ONLINE', 'OFFLINE']).default('ONLINE'),
    participantCount: z.number().int().positive().max(10000).default(1),
    requestId: z.string().uuid().optional(),
    policyAccepted: z.boolean().optional(),
})

export const updateReservationSchema = z.object({
    status: z.enum([
        'PENDING',
        'CONFIRMED',
        'CHECKED_IN',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'NO_SHOW',
    ]).optional(),
    notes: z.string().optional(),
    customerName: z.string().min(2).optional(),
    customerEmail: z.string().email().optional(),
    customerPhone: z.string().min(10).optional(),
    checkIn: z.string().or(z.date()).optional(),
    checkOut: z.string().or(z.date()).optional(),
})

// ============================================================
// PAYMENTS
// ============================================================

export const createPaymentSchema = z.object({
    reservationId: z.string().uuid('Reservation ID inválido'),
    amount: z.number().positive('Valor deve ser positivo'),
    tokenCardId: z.string().min(1, 'Token do cartão é obrigatório'),
    installments: z.number().int().min(1).max(12).default(1),
    customerName: z.string().min(2, 'Nome é obrigatório'),
    customerEmail: z.string().email('Email inválido'),
})

// ============================================================
// MENU
// ============================================================

export const createMenuCategorySchema = z.object({
    name: z.string().min(1, 'Nome é obrigatório'),
    slug: z.string().min(1, 'Slug é obrigatório'),
    description: z.string().optional(),
    displayOrder: z.number().int().default(0),
})

export const createMenuItemSchema = z.object({
    categoryId: z.string().uuid('Category ID inválido'),
    name: z.string().min(1, 'Nome é obrigatório'),
    description: z.string().optional(),
    ingredients: z.string().optional(),
    price: z.number().positive('Preço deve ser positivo'),
    imageUrl: optionalMediaUrlOrPathSchema,
    preparationTime: z.number().int().positive().optional(),
    allergyInfo: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    displayOrder: z.number().int().default(0),
})

export const updateMenuItemSchema = createMenuItemSchema.partial().extend({
    isAvailable: z.boolean().optional(),
})

// ============================================================
// EVENTS
// ============================================================

export const createEventSchema = z.object({
    title: z.string().min(1, 'Título é obrigatório'),
    slug: z.string().min(1, 'Slug é obrigatório'),
    description: z.string().optional(),
    fullDescription: z.string().optional(),
    eventType: z.enum(['DJ_NIGHT', 'LIVE_MUSIC', 'THEMED_PARTY', 'WEDDING', 'CORPORATE', 'OTHER']).default('OTHER'),
    startDate: z.string().or(z.date()),
    endDate: z.string().or(z.date()).optional(),
    bannerImageUrl: optionalMediaUrlOrPathSchema,
    posterImageUrl: optionalMediaUrlOrPathSchema,
    galleryImages: z.array(mediaUrlOrPathSchema).optional(),
    djName: z.string().optional(),
    bands: z.array(z.string()).optional(),
    specialDrinks: z.array(z.string()).optional(),
    specialFood: z.array(z.string()).optional(),
    themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    maxCapacity: z.number().int().positive().optional(),
    ticketPrice: z.number().positive().optional(),
})

export const updateEventSchema = createEventSchema.partial().extend({
    isActive: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
})

// ============================================================
// EVENT GALLERIES (PORTFÓLIO)
// ============================================================

const optionalEventGalleryDateSchema = z
    .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (YYYY-MM-DD)'), z.literal('')])
    .optional()

const eventGalleryPhotoSchema = z.object({
    imageUrl: mediaUrlOrPathSchema,
    caption: z.string().max(300, 'Legenda muito longa').optional().or(z.literal('')),
    displayOrder: z.number().int().nonnegative().optional(),
})

const optionalCtaHrefSchema = z
    .union([z.string().trim(), z.literal('')])
    .optional()
    .refine((value) => {
        if (!value) return true
        return value.startsWith('/') || isHttpUrl(value)
    }, {
        message: 'Link de CTA inválido. Use caminho "/..." ou URL http(s).',
    })

export const createEventGallerySchema = z.object({
    title: z.string().trim().min(1, 'Título é obrigatório').max(150, 'Título muito longo'),
    slug: z.string().trim().min(1, 'Slug é obrigatório').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido'),
    eventDate: optionalEventGalleryDateSchema,
    shortDescription: z.string().max(220, 'Resumo muito longo').optional().or(z.literal('')),
    description: z.string().max(10000, 'Descrição muito longa').optional().or(z.literal('')),
    coverImageUrl: optionalMediaUrlOrPathSchema,
    ctaText: z.string().max(60, 'CTA muito longo').optional().or(z.literal('')),
    ctaHref: optionalCtaHrefSchema,
    isActive: z.boolean().default(true),
    displayOrder: z.number().int().nonnegative().optional(),
    images: z.array(eventGalleryPhotoSchema).max(200, 'Máximo de 200 fotos').optional(),
})

export const updateEventGallerySchema = createEventGallerySchema.partial()

// ============================================================
// DAY CONFIGS (CALENDÁRIO AVANÇADO)
// ============================================================

const dayConfigPriceOverrideSchema = z.object({
    price: z.number().nonnegative('Preço deve ser maior ou igual a zero'),
    consumable: z.number().nonnegative('Consumação deve ser maior ou igual a zero').optional(),
})

const dayConfigTicketLotSchema = z.object({
    name: z.string().min(1, 'Nome do lote é obrigatório'),
    endsAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data limite do lote inválida (YYYY-MM-DD)'),
    price: z.number().nonnegative('Preço do lote deve ser maior ou igual a zero'),
    consumable: z.number().nonnegative('Consumação do lote deve ser maior ou igual a zero').optional(),
    soldOut: z.boolean().optional(),
})

const dayConfigReservableItemsSchema = z.object({
    bangalos: z.boolean(),
    sunbeds: z.boolean(),
    restaurantTables: z.boolean(),
    beachTables: z.boolean(),
    dayUse: z.boolean(),
})

export const createDayConfigSchema = z.object({
    commercialPeriodId: z.string().uuid().optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (YYYY-MM-DD)'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    status: z.enum(['NORMAL', 'EVENT', 'PRIVATE_EVENT', 'BLOCKED', 'WAITING_RELEASE']).default('NORMAL'),
    reservationsEnabled: z.boolean().default(true),
    title: z.string().max(150, 'Título muito longo').optional().or(z.literal('')),
    release: z.string().max(5000, 'Release muito longo').optional().or(z.literal('')),
    flyerImageUrl: optionalMediaUrlOrPathSchema,
    highlightOnHome: z.boolean().default(false),
    priceOverrides: z.record(z.string(), dayConfigPriceOverrideSchema).optional(),
    commercialConditions: commercialConditionsSchema.optional(),
    ticketLots: z.array(dayConfigTicketLotSchema).max(10, 'Máximo de 10 lotes').optional(),
    reservableItems: dayConfigReservableItemsSchema.optional(),
})

// Zod defaults still run inside partial objects. A PATCH must preserve omitted fields.
export const updateDayConfigSchema = createDayConfigSchema.partial().extend({
    status: createDayConfigSchema.shape.status.removeDefault().optional(),
    reservationsEnabled: createDayConfigSchema.shape.reservationsEnabled.removeDefault().optional(),
    highlightOnHome: createDayConfigSchema.shape.highlightOnHome.removeDefault().optional(),
})

export const updateReservationGlobalConfigSchema = z.object({
    reservableItems: dayConfigReservableItemsSchema.optional(),
    priceOverrides: z.record(z.string(), dayConfigPriceOverrideSchema).optional(),
    commercialConditions: commercialConditionsSchema.optional(),
})

// ============================================================
// PDV
// ============================================================

export const createPDVOrderSchema = z.object({
    reservationId: z.string().uuid('Reservation ID inválido'),
    items: z.array(z.object({
        menuItemId: z.string().uuid('MenuItem ID inválido'),
        quantity: z.number().int().positive('Quantidade deve ser positiva'),
        specialInstructions: z.string().optional(),
    })).min(1, 'Pelo menos um item é obrigatório'),
    notes: z.string().optional(),
    discount: z.number().min(0).default(0),
})

export const updatePDVOrderSchema = z.object({
    status: z.enum([
        'PENDING',
        'PREPARING',
        'READY',
        'DELIVERED',
        'COMPLETED',
        'CANCELLED',
    ]).optional(),
    notes: z.string().optional(),
    discount: z.number().min(0).optional(),
})

// ============================================================
// QUERY PARAMS
// ============================================================

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const reservationFiltersSchema = z.object({
    status: z.enum([
        'PENDING',
        'CONFIRMED',
        'CHECKED_IN',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'NO_SHOW',
    ]).optional(),
    source: z.enum(['ONLINE', 'OFFLINE']).optional(),
    cabinId: z.string().uuid().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    search: z.string().optional(),
})

export const menuFiltersSchema = z.object({
    categoryId: z.string().uuid().optional(),
    isAvailable: z.coerce.boolean().optional(),
    search: z.string().optional(),
    tags: z.array(z.string()).optional(),
})

export const eventFiltersSchema = z.object({
    eventType: z.enum(['DJ_NIGHT', 'LIVE_MUSIC', 'THEMED_PARTY', 'WEDDING', 'CORPORATE', 'OTHER']).optional(),
    isActive: z.coerce.boolean().optional(),
    isFeatured: z.coerce.boolean().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
})
