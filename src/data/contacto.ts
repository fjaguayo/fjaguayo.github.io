import DATA from '../content/contacto.json'

/** Datos de contacto de la Oficina de Correos. Se editan desde /admin (src/content/contacto.json). */
export const EMAIL = DATA.email
export const SUBJECT = DATA.subject
export const SUBJECT_EN = DATA.subjectEn

/**
 * Id del formulario de Formspree (https://formspree.io), p. ej. 'xyzabcde'.
 * Vacío: el botón "Enviar postal" abre el correo del visitante con el mensaje ya escrito.
 * Con id: la postal se envía desde la web y te llega a tu Gmail sin salir de ella.
 */
export const FORMSPREE_ID = DATA.formspreeId

export const gmailUrl = (body = '', subject = SUBJECT) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(subject)}${
    body ? `&body=${encodeURIComponent(body)}` : ''
  }`

export const mailtoUrl = (body = '', subject = SUBJECT) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
