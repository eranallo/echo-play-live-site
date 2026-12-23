import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  PDFDocument,
  PDFName,
  PDFString,
  PDFArray,
  rgb,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
} from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import QRCode from 'qrcode'
import sharp from 'sharp'
import { getPerformance, performanceUrl } from '../lib/public/performances.mjs'
import { bandKits, KIT_EDITION, kitDownloadsPath, kitShortLink, quickFacts } from '../lib/press/kit-content.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const W = 612,
  H = 792,
  M = 44,
  CW = W - M * 2
const color = (hex) =>
  rgb(
    ...hex
      .replace('#', '')
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255),
  )
const ink = color('#11191D'),
  paper = color('#F5F0E8'),
  gray = color('#545E63'),
  white = color('#F5F0E8'),
  amber = color('#EFC47C')
const ascii = (value) =>
  value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')

await mkdir(path.join(root, 'public/press/kits'), { recursive: true })
const requestedSlugs = process.argv.slice(2)
if (requestedSlugs.some(slug => !bandKits.some(kit => kit.slug === slug))) {
  throw new Error('Unknown band requested. Use a public band slug or omit arguments for all kits.')
}
for (const kit of bandKits.filter(kit => !requestedSlugs.length || requestedSlugs.includes(kit.slug))) {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  pdf.setTitle(`${kit.name} | Echo Play Live Band Kit`)
  pdf.setAuthor('Echo Play Live')
  pdf.setSubject(`${kit.label}. Band overview, photography and booking information.`)
  pdf.setCreator('Echo Play Live')
  pdf.setLanguage('en-US')
  pdf.setCreationDate(new Date('2026-12-22T00:00:00Z'))
  pdf.setModificationDate(new Date(`${kit.modifiedDate}T00:00:00Z`))
  // Static faces keep PDF rendering consistent with the selected website families.
  const bold = await pdf.embedFont(await readFile(path.join(root, 'app/fonts/CabinetGrotesk-Bold.ttf')), {
    subset: false,
    // Keep searchable/copyable text intact: this renderer mis-maps Cabinet's ft ligature.
    features: { liga: false, clig: false },
  })
  const regular = await pdf.embedFont(await readFile(path.join(root, 'app/fonts/DMSans-Regular.ttf')), { subset: false })
  // Amber marks dark surfaces; deep slate provides readable accents on paper.
  const accent = color('#202C32')
  const assets = path.join(root, 'public/press/bands', kit.slug)
  // Photos are sized for the page (about 200 dpi) so the PDF is easy to email.
  // Full-size files are on the download page.
  const pagePhoto = async (photo, width) =>
    pdf.embedJpg(await sharp(path.join(assets, photo.file)).resize({ width, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer())
  const [logo, bandPhoto, left, right, sealWhite, sealBlack, qr] = await Promise.all([
    pdf.embedPng(await sharp(path.join(assets, 'logo.png')).resize({ width: 1200, height: 700, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer()),
    pagePhoto(kit.bandPhoto, 1800),
    pagePhoto(kit.photoPair[0], 1000),
    pagePhoto(kit.photoPair[1], 1000),
    pdf.embedPng(await readFile(path.join(root, 'public/brand/epl-seal-white.png'))),
    pdf.embedPng(await readFile(path.join(root, 'public/brand/epl-seal-black.png'))),
    pdf.embedPng(
      await QRCode.toBuffer(`https://echoplay.live/press/${kit.slug}`, {
        type: 'png',
        width: 300,
        margin: 2,
        errorCorrectionLevel: 'M',
      }),
    ),
  ])
  const txt = (page, value, x, top, size = 11, font = regular, fill = ink) =>
    page.drawText(ascii(value), { x, y: H - top - size, size, font, color: fill })
  const line = (page, x, top, width, fill = accent) =>
    page.drawRectangle({ x, y: H - top - 1, width, height: 1, color: fill })
  function paragraph(
    page,
    value,
    x,
    top,
    width,
    size = 11.5,
    leading = 17,
    fill = ink,
    font = regular,
    maxBottom = 740,
  ) {
    let words = ascii(value).split(/\s+/),
      row = '',
      y = top
    for (const word of words) {
      const next = row ? row + ' ' + word : word
      if (font.widthOfTextAtSize(next, size) > width && row) {
        txt(page, row, x, y, size, font, fill)
        y += leading
        row = word
      } else row = next
    }
    if (row) {
      txt(page, row, x, y, size, font, fill)
      y += leading
    }
    if (y > maxBottom)
      throw new Error(`${kit.slug}: text exceeded its layout region (${y} > ${maxBottom})`)
    return y
  }
  function imageFit(page, img, x, top, width, height) {
    const scale = Math.min(width / img.width, height / img.height),
      w = img.width * scale,
      h = img.height * scale
    page.drawImage(img, {
      x: x + (width - w) / 2,
      y: H - top - h - (height - h) / 2,
      width: w,
      height: h,
    })
  }
  function imageCover(page, img, x, top, width, height, vertical = 0.5) {
    const scale = Math.max(width / img.width, height / img.height),
      w = img.width * scale,
      h = img.height * scale
    page.pushOperators(
      pushGraphicsState(),
      rectangle(x, H - top - height, width, height),
      clip(),
      endPath(),
    )
    page.drawImage(img, {
      x: x - (w - width) / 2,
      y: H - top - height - (h - height) * (1 - vertical),
      width: w,
      height: h,
    })
    page.pushOperators(popGraphicsState())
  }
  function link(page, label, url, x, top, size = 11, fill = ink, hitArea = null) {
    txt(page, label, x, top, size, bold, fill)
    const width = bold.widthOfTextAtSize(ascii(label), size)
    if (kit.catalogLinkLabel && size >= 9 && !hitArea) {
      page.drawRectangle({ x, y: H - top - size - 2, width, height: 0.55, color: fill })
    }
    const annot = pdf.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: hitArea || [x, H - top - size - 4, x + width, H - top + 4],
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    })
    const ref = pdf.context.register(annot)
    const annots = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray)
    if (annots) annots.push(ref)
    else page.node.set(PDFName.of('Annots'), pdf.context.obj([ref]))
  }
  function base(number, dark = false) {
    const page = pdf.addPage([W, H])
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: dark ? ink : paper })
    const fill = dark ? white : ink
    imageFit(page, dark ? sealWhite : sealBlack, M, 27, 26, 26)
    txt(page, 'ECHO PLAY LIVE', M + 36, 34, 8.5, bold, fill)
    const label = number === 1 ? 'BAND KIT / 2026' : kit.name.toUpperCase()
    const labelW = bold.widthOfTextAtSize(label, 8)
    txt(page, label, W - M - labelW, 35, 8, bold, fill)
    line(page, M, 747, CW, dark ? color('#344044') : color('#D3D0CD'))
    link(
      page,
      'echoplay.live',
      `https://echoplay.live/press/${kit.slug}`,
      M,
      761,
      8,
      dark ? color('#B6B9B8') : gray,
    )
    txt(
      page,
      `${KIT_EDITION}  /  ${String(number).padStart(2, '0')}`,
      W - M - 119,
      761,
      8,
      regular,
      dark ? color('#B6B9B8') : gray,
    )
    return page
  }
  // 01: Identity and a single strong photographic field.
  const p1 = base(1, true)
  if (kit.logoStyle === 'badge') {
    imageFit(p1, logo, M, 83, 164, 164)
    txt(p1, 'THE DICK', 235, 105, 31, bold, white)
    txt(p1, 'BELDINGS', 235, 143, 31, bold, white)
    paragraph(
      p1,
      'Fort Worth, Texas / 90s rock',
      235,
      195,
      325,
      10.5,
      16,
      color('#B6B9B8'),
      regular,
      250,
    )
  } else {
    const logoW = kit.logoStyle === 'stacked' ? 264 : 450
    imageFit(p1, logo, M, 81, logoW, 174)
  }
  let headSize = 32
  while (kit.headline.some((s) => bold.widthOfTextAtSize(ascii(s), headSize) > CW)) headSize--
  kit.headline.forEach((s, i) => txt(p1, s, M, 278 + i * 39, headSize, bold, white))
  line(p1, M, 370, 64, amber)
  imageCover(p1, bandPhoto, 0, 390, W, 275, kit.bandPhoto.focus[1] / 100)
  txt(p1, kit.label.toUpperCase(), M, 686, 9, bold, white)
  paragraph(p1, kit.intro, M, 709, CW, 10.3, 14, color('#B6B9B8'), regular, 741)

  // 02: Short bio, tangible photography, and a clear musical identity.
  const p2 = base(2)
  txt(p2, 'THE SHOW', M, 89, 9, bold, accent)
  txt(p2, 'About the band', M, 113, 36, bold)
  paragraph(p2, kit.bio, M, 175, CW, 11.5, 17, ink, regular, 300)
  const photoTop = 316,
    photoHeight = 184
  imageCover(p2, left, M, photoTop, 256, photoHeight, kit.photoPair[0].focus[1] / 100)
  imageCover(p2, right, M + 268, photoTop, 256, photoHeight, kit.photoPair[1].focus[1] / 100)
  txt(p2, 'THE SOUND', M, 547, 9, bold, accent)
  paragraph(p2, kit.soundTitle, M, 569, 210, 20, 25, ink, bold, 635)
  let soundY = 571
  for (const item of kit.sound)
    soundY = paragraph(p2, item, M + 240, soundY, 284, 11.2, 19, ink, regular, 695)
  paragraph(
    p2,
    kit.soundNote,
    M + 240,
    Math.max(soundY + 10, 652),
    284,
    8.7,
    12,
    gray,
    regular,
    729,
  )
  const performance = getPerformance(kit.slug)
  if (performance) link(p2, `Watch ${performance.title} live`, performanceUrl(performance), M, kit.catalogLinkLabel ? 661 : 673, 10)
  if (kit.catalogLinkLabel) {
    paragraph(p2, kit.catalogLinkNote, M, performance ? 627 : 644, 210, 9, 13, gray, regular, performance ? 657 : 674)
    p2.drawRectangle({ x: M, y: H - 717, width: 210, height: 36, color: ink })
    link(p2, kit.catalogLinkLabel, `https://echoplay.live/bands/${kit.slug}#music`,
      M + 12, 692, 11, white, [M, H - 717, M + 210, H - 681])
  } else {
    link(p2, 'Explore the music online', `https://echoplay.live/bands/${kit.slug}#music`, M, 694, 9)
  }

  // 03: The facts a venue needs for an offer or a listing, then how to book.
  const p3 = base(3)
  txt(p3, 'FOR VENUES & EVENT PLANNERS', M, 89, 9, bold, accent)
  txt(p3, 'The quick facts', M, 113, 36, bold)
  let factY = 172
  for (const [label, value] of [...quickFacts(kit), ['List the show as', kit.billing]]) {
    line(p3, M, factY, CW, color('#D3D0CD'))
    txt(p3, label, M, factY + 8, 10, bold, accent)
    factY = paragraph(p3, value, M + 130, factY + 7, CW - 130, 11, 15, ink, regular, 500) + 6
  }
  line(p3, M, factY, CW, color('#D3D0CD'))
  paragraph(
    p3,
    "Send us the date, venue, city and set length. We'll check availability and work through sound, lighting, load-in, travel and pricing with you. Ask us for the current stage plot and input list.",
    M,
    factY + 14,
    CW,
    11,
    16,
    gray,
    regular,
    548,
  )
  p3.drawRectangle({ x: M, y: H - 683, width: CW, height: 126, color: ink })
  txt(p3, 'BOOKING / ECHO PLAY LIVE', M + 20, 575, 8, bold, amber)
  link(p3, kit.bookingEmail, `mailto:${kit.bookingEmail}`, M + 20, 598, 15, white)
  link(
    p3,
    'Start a booking inquiry',
    `https://echoplay.live/contact?band=${kit.slug}`,
    M + 20,
    635,
    10,
    white,
  )
  imageFit(p3, qr, W - M - 109, 572, 92, 92)
  txt(p3, 'SCAN FOR THE ONLINE KIT', W - M - 121, 668, 6.3, bold, white)
  link(p3, `Photos, logos & bio: ${kitShortLink(kit.slug)}`, `https://echoplay.live${kitDownloadsPath(kit.slug)}`, M, 698, 9)
  let socialX = M
  for (const [label, url] of Object.entries(kit.social)) {
    link(p3, label, url, socialX, 719, 9)
    socialX += bold.widthOfTextAtSize(label, 9) + 22
  }
  const bytes = await pdf.save()
  await writeFile(path.join(root, 'public/press/kits', `${kit.slug}.pdf`), bytes)
  console.log(`${kit.name}: 3 pages, ${(bytes.length / 1024 / 1024).toFixed(2)} MB`)
}
