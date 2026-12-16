import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

// Both values are PUBLIC by design (the anon key is safe in the browser; access is enforced by RLS).
const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const SB_ON = !!(URL_ && KEY)
export const sb = SB_ON ? createClient(URL_, KEY) : null

export const CATEGORIES = ['Pre-events', 'Exhibitions', 'Workshops', 'Seminars', 'Competitions', 'Others']

// public URL of a file in a public bucket (pass `download` to force a file download)
export const pub = (bucket, path, download) =>
  path ? `${URL_}/storage/v1/object/public/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}${download ? '?download=' + encodeURIComponent(download) : ''}` : ''

const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '')

/* load(): async fn. Returns [data, failed]. data is null while loading. */
function useLive(load) {
  const [s, setS] = useState([null, false])
  useEffect(() => {
    if (!SB_ON) return
    let off = false
    load().then(d => !off && setS([d, false])).catch(() => !off && setS([null, true]))
    return () => { off = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return s
}

export const useSponsors = () => useLive(async () => {
  const { data, error } = await sb.from('sponsors').select('*').eq('visible', true).order('sort_order').order('name')
  if (error) throw error
  return data.map(s => ({ name: s.name, img: pub('sponsors', s.logo_path), cat: s.category || '', text: s.caption || '', link: safeUrl(s.website) }))
})

export const useGallery = () => useLive(async () => {
  const { data, error } = await sb.from('gallery_events')
    .select('id,title,category,event_date,description,gallery_photos(id,path,caption,sort)')
    .eq('published', true).order('event_date', { ascending: false, nullsFirst: false })
  if (error) throw error
  return data.map(e => ({
    id: e.id, title: e.title, cat: e.category, date: e.event_date, text: e.description || '',
    photos: [...e.gallery_photos].sort((a, b) => a.sort - b.sort).map(p => ({ img: pub('gallery', p.path), cap: p.caption || '' })),
  })).filter(e => e.photos.length)
})

export const useEditions = () => useLive(async () => {
  const { data, error } = await sb.from('magazine_editions').select('*').eq('published', true).order('year', { ascending: false }).order('created_at', { ascending: false })
  if (error) throw error
  return data.map(m => ({
    id: m.id, title: m.title, vol: m.volume || '', year: m.year, text: m.description || '',
    cover: pub('magazine', m.cover_path), pdf: pub('magazine', m.pdf_path),
    dl: pub('magazine', m.pdf_path, (m.title || 'BRIDGE').replace(/[^\w.-]+/g, '_') + '.pdf'),
  }))
})

export const MIME = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }

export async function submitArticle(f, file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  if (!MIME[ext]) throw new Error('Please upload a PDF or DOCX file.')
  if (file.size > 10 * 1024 * 1024) throw new Error('The file is larger than 10 MB.')
  const id = crypto.randomUUID()
  const path = `${id}/${file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-80)}`
  const up = await sb.storage.from('submissions').upload(path, file, { contentType: MIME[ext] })
  if (up.error) throw new Error('Upload failed. Please try again.')
  const { error } = await sb.from('article_submissions').insert({
    id, author_name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() || null,
    affiliation: f.affiliation.trim() || null, title: f.title.trim(), abstract: f.abstract.trim(), file_path: path,
  })
  if (error) throw new Error('Could not save your submission. Please try again.')
}

export const normRoll = v => String(v || '').toUpperCase().replace(/\s+/g, '')
export const ROLL_RE = /^\d{3}[A-Z]{3}\d{3}$/
export async function verifyMember(roll) {
  const { data, error } = await sb.functions.invoke('verify-member', { body: { roll } })
  if (error || !data || !data.ok) throw new Error('fail')
  return data.found || []
}
