// Spots the obvious ads that people type into the booking form. A flagged one is
// still saved to Airtable with a note on it; only the email is skipped.
//
// It leans toward letting ads through. A missed ad is one extra email, but a
// hidden booking could cost a show. So it takes two different signs of an ad,
// and anyone who gave event details or talks about playing is never flagged.
// Picking a band is one click and ads do it too, so that only raises the bar to
// three signs.
export const AD_NOTE = 'Looks like an ad, so the website did not email it.'

const EVENT_DETAILS = ['date', 'attendance', 'budget', 'production']
const ASKS_FOR_A_BAND =
  /\blook(?:ing)? for (?:an? |some )?(?:live )?(?:bands?|music|acts?|entertainment)\b|\b(?:to|in|about) book(?:ing)? (?:you|your band|the band|a band)\b|\bare you (?:guys )?(?:free|available)\b|\byour (?:availability|rates?|pricing)\b/i
const ABOUT_A_SHOW =
  /\b(?:weddings?|birthday|festival|hire|hiring|line-?up|perform(?:ing|ance)?|gigs?|play(?:ing)? (?:at|for|our|a)|our (?:venue|bar|event|party|restaurant|stage|crowd|guests))\b/i

const SIGNS = [
  // Listing sites
  /\b(?:catalog(?:ue)?s?|director(?:y|ies))\b/i,
  /\b(?:list|add|register|submit)(?:ing)? (?:you|echoplay\.live|your (?:website|site|business|company)) (?:in|on|to|with)\b|\b(?:being|get|getting) listed\b|\bfree listing\b|\blisting is free\b/i,
  /\bno fees?,? (?:and|or) (?:no )?commissions?\b|\bregistration link\b|\bregister yourself\b/i,
  // Search ranking and links
  /\bseo\b|\bsearch engine|\b(?:first|top) (?:page|spot|position) (?:of|on) google\b|\bgoogle rank/i,
  /\bback-?links?\b|\bguest posts?\b|\bsponsored (?:post|article)s?\b|\bdomain authority\b/i,
  // Services for the website or business
  /\b(?:redesign|rebuild|improve|audit|review(?:ed|ing)?) (?:of )?your (?:website|site)\b|\byour (?:website|site)(?:'s|’s)? (?:traffic|ranking|design|speed|performance)\b/i,
  /\b(?:web|website|app|mobile app) (?:design|development|developers?)\b|\blead generation\b|\bdigital marketing\b|\bvirtual assistants?\b|\bexplainer videos?\b/i,
  /\b(?:more|buy|real|grow your) (?:instagram |tiktok |facebook )?followers\b/i,
  /\b(?:business|merchant) (?:loans?|funding|cash advance)\b|\bworking capital\b/i,
  // Mass mail
  /\bunsubscribe\b|\bopt[- ]?out\b|\b(?:will not|won['’]t) (?:write|email|contact you|message you) again\b/i,
]

export function looksLikeAd(data) {
  if (EVENT_DETAILS.some((field) => data[field])) return false
  if (ABOUT_A_SHOW.test(data.message) || ASKS_FOR_A_BAND.test(data.message)) return false
  return SIGNS.filter((sign) => sign.test(data.message)).length >= (data.band ? 3 : 2)
}
