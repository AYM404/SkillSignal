import { useRef, useState, useEffect } from 'react'
import { LockKeyhole } from 'lucide-react'
import { tr } from './language'

const encode = new TextEncoder()
async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey('raw', encode.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
type Snapshot = { skills: string[]; done: string[]; role: string }
export function Progress({ current, restore }: { current: Snapshot; restore: (v: Snapshot) => void }) {
  const pass = useRef<HTMLInputElement>(null)
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function transfer(file?: File) {
    const password = pass.current!.value
    if (password.length < 10) {
      setMessage(tr('Use a passphrase of at least 10 characters.', 'कम से कम 10 अक्षर इस्तेमाल करें।'))
      return
    }
    pass.current!.value = ''
    setBusy(true)
    setMessage('')
    try {
      if (file) {
        if (file.size > 500000) throw Error()
        const bytes = new Uint8Array(await file.arrayBuffer())
        const key = await keyFrom(password, bytes.slice(0, 16))
        const raw = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: bytes.slice(16, 28) },
          key,
          bytes.slice(28),
        )
        const value = JSON.parse(new TextDecoder().decode(raw))
        if (
          typeof value.role !== 'string' ||
          ![value.skills, value.done].every(
            (a) =>
              Array.isArray(a) &&
              a.length <= 1000 &&
              a.every((v) => typeof v === 'string' && v.length <= 80),
          )
        )
          throw Error()
        if (!active.current) return
        restore(value)
        setMessage(tr('Progress restored.', 'प्रगति बहाल हुई।'))
      } else {
        const salt = crypto.getRandomValues(new Uint8Array(16)),
          iv = crypto.getRandomValues(new Uint8Array(12))
        const key = await keyFrom(password, salt)
        const data = await crypto.subtle.encrypt(
          { name: 'AES-GCM', iv },
          key,
          encode.encode(JSON.stringify(current)),
        )
        if (!active.current) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([salt, iv, data]))
        a.download = 'My-SkillSignal.signal'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 5000)
        setMessage(
          tr(
            'Keep your file and passphrase safe. There is no password recovery.',
            'फ़ाइल और पासफ़्रेज़ सुरक्षित रखें। पासफ़्रेज़ वापस नहीं मिल सकता।',
          ),
        )
      }
    } catch {
      setMessage(
        tr(
          'Check the file and passphrase. Use HTTPS or the offline app.',
          'फ़ाइल और पासफ़्रेज़ जाँचें। HTTPS या ऑफलाइन ऐप इस्तेमाल करें।',
        ),
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <details className="save-progress">
      <summary>
        <LockKeyhole size={15} />
        {tr('Save or restore progress', 'प्रगति सहेजें या खोलें')}
      </summary>
      <p>
        {tr(
          'Optional encrypted file with selected skills, completed steps and target role only. Keep the file on your device. Restore replaces your current selection.',
          'वैकल्पिक एन्क्रिप्टेड फ़ाइल में केवल कौशल, पूरे चरण और लक्ष्य रहेंगे। खोलने पर मौजूदा चयन बदल जाएगा।',
        )}
      </p>
      <input
        type="password"
        ref={pass}
        autoComplete="new-password"
        aria-label={tr('File passphrase', 'फ़ाइल पासफ़्रेज़')}
        placeholder={tr('File passphrase · 10+ characters', 'फ़ाइल पासफ़्रेज़ · 10+ अक्षर')}
      />
      <div className="actions">
        <button disabled={busy} className="button" onClick={() => transfer()}>
          {tr('Save file', 'सहेजें')}
        </button>
        <label className="button file-choice">
          {tr('Restore file', 'खोलें')}
          <input
            type="file"
            disabled={busy}
            accept=".signal"
            aria-label={tr('Restore file', 'फ़ाइल बहाल करें')}
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void transfer(f)
            }}
          />
        </label>
      </div>
      <p role="status">{message}</p>
    </details>
  )
}
