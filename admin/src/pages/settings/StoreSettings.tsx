import { useEffect, useState } from 'react'
import { Button, Input, Textarea } from '@/components/ui'
import { getStorefrontSettings, updateStorefrontSettings } from '@/services/storeSettingService'
import { toast } from 'react-toastify'

export function StoreSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [brandName, setBrandName] = useState('')
  const [supportEmail, setSupportEmail] = useState('')
  const [supportPhone, setSupportPhone] = useState('')
  const [seoTitleDefault, setSeoTitleDefault] = useState('')
  const [seoDescriptionDefault, setSeoDescriptionDefault] = useState('')
  const [footerLinksText, setFooterLinksText] = useState('[]')
  const [socialLinksText, setSocialLinksText] = useState('[]')

  useEffect(() => {
    void (async () => {
      setLoading(true)
      try {
        const s = await getStorefrontSettings()
        setBrandName(s.brandName || '')
        setSupportEmail(s.supportEmail || '')
        setSupportPhone(s.supportPhone || '')
        setSeoTitleDefault(s.seoTitleDefault || '')
        setSeoDescriptionDefault(s.seoDescriptionDefault || '')
        setFooterLinksText(JSON.stringify(s.footerLinks || [], null, 2))
        setSocialLinksText(JSON.stringify(s.socialLinks || [], null, 2))
      } catch {
        toast.error('Failed to load settings.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const save = async () => {
    let footerLinks: Array<{ label: string; href: string }> = []
    let socialLinks: Array<{ label: string; href: string }> = []
    try {
      footerLinks = JSON.parse(footerLinksText || '[]')
      socialLinks = JSON.parse(socialLinksText || '[]')
    } catch {
      toast.error('Footer/Social links must be valid JSON arrays.')
      return
    }

    setSaving(true)
    try {
      await updateStorefrontSettings({
        brandName,
        supportEmail,
        supportPhone,
        seoTitleDefault,
        seoDescriptionDefault,
        footerLinks,
        socialLinks,
      })
      toast.success('Settings saved.')
    } catch {
      toast.error('Could not save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading settings…</p>

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">Store Settings</h1>
        <p className="mt-1 text-sm text-slate-600">Manage brand, support and SEO defaults.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand name" />
        <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} placeholder="Support email" />
        <Input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} placeholder="Support phone" />
        <Input value={seoTitleDefault} onChange={(e) => setSeoTitleDefault(e.target.value)} placeholder="Default SEO title" />
      </div>
      <Textarea value={seoDescriptionDefault} onChange={(e) => setSeoDescriptionDefault(e.target.value)} rows={3} placeholder="Default SEO description" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Textarea value={footerLinksText} onChange={(e) => setFooterLinksText(e.target.value)} rows={8} placeholder='[{"label":"About","href":"/about"}]' />
        <Textarea value={socialLinksText} onChange={(e) => setSocialLinksText(e.target.value)} rows={8} placeholder='[{"label":"Instagram","href":"https://..."}]' />
      </div>

      <Button type="button" disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : 'Save Settings'}</Button>
    </div>
  )
}

