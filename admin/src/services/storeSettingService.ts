import api from '@/api/axios'
import { ENDPOINTS } from '@/constants/api'

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T
  return (body?.data ?? body) as T
}

export interface StorefrontSettingsDto {
  _id?: string
  brandName?: string
  supportEmail?: string
  supportPhone?: string
  seoTitleDefault?: string
  seoDescriptionDefault?: string
  footerLinks?: Array<{ label: string; href: string }>
  socialLinks?: Array<{ label: string; href: string }>
}

export async function getStorefrontSettings() {
  const res = await api.get(ENDPOINTS.store.storeSettings)
  return unwrap<StorefrontSettingsDto>(res)
}

export async function updateStorefrontSettings(payload: StorefrontSettingsDto) {
  const res = await api.patch(ENDPOINTS.store.storeSettings, payload)
  return unwrap<StorefrontSettingsDto>(res)
}

