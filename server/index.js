import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import nodemailer from 'nodemailer'
import rateLimit from 'express-rate-limit'

const app = express()
app.use(express.json({ limit: '10kb' }))
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
})
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]))
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { error: 'Too many messages. Please try again later.' } })

app.post('/api/contact', limiter, async (req, res) => {
  const { name = '', email = '', subject = '', message = '', website = '' } = req.body || {}
  if (website) return res.json({ ok: true }) // honeypot: bots fill this
  if (!name.trim() || !message.trim() || !/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ error: 'Please enter your name, a valid email and a message.' })
  try {
    await transporter.sendMail({
      from: `"CESS Nepal Website" <${process.env.SMTP_USER}>`,
      to: process.env.MAIL_TO,
      replyTo: `"${name.replace(/["\r\n]/g, '')}" <${email}>`,
      subject: `[Website] ${subject.replace(/[\r\n]/g, ' ').trim() || 'New message'} (from ${name.replace(/[\r\n]/g, ' ')})`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><b>${esc(name)}</b> (${esc(email)})</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`,
    })
    res.json({ ok: true })
  } catch (err) {
    console.error('Mail error:', err.message)
    res.status(500).json({ error: 'Could not send your message right now. Please email us directly.' })
  }
})

app.get('/api/health', (_, res) => res.json({ ok: true }))
app.listen(process.env.PORT || 5000, () => console.log('API running on port', process.env.PORT || 5000))
