// The inquiry a visitor just sent, held only in this page's memory so the
// thank-you page can show it. Nothing is written to browser storage or the URL,
// so a refresh clears it.
let latest = null

export function rememberInquiry(inquiry) {
  latest = inquiry
}

export function latestInquiry() {
  return latest
}

export function inquiryCopyText({ receipt, form }) {
  return `Echo Play Live: Booking inquiry sent
Reference: ${receipt.reference}
Sent: ${receipt.receivedAt}

Name: ${form.name}
Email: ${form.email}
Band: ${form.band || 'Help me choose'}
Event: ${form.eventType}
Preferred date: ${form.date || 'To discuss'}
Venue: ${form.venue}
Audience: ${form.attendance}
Budget: ${form.budget}
Production: ${form.production}

${form.message}

Your booking still needs to be confirmed.
Questions or additions: ${receipt.bookingEmail}
https://echoplay.live
`
}
