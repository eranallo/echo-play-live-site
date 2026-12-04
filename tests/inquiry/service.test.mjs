import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { sendInquiry, validateInquiry, bookingMessage } from '../../lib/inquiry-service.mjs'
const bands = [{name:'Test Band',airtableId:'rec00000000000001',bookingEmail:'band@example.com'}]
const valid = {name:'Fixture Booker',email:'booker@example.com',band:'Test Band',eventType:'Festival',date:'2027-05-08',venue:'Fixture venue',message:'Fixture only',requestId:'a03e22d1-43a0-4ac5-8cc8-2b405aa6d801'}
const configured = {bands,reserve:async()=>{},apiKey:'fixture-key',from:'Echo Play Live website <bookings@notify.echoplay.live>'}
const success = () => ({ok:true,json:async()=>({id:'49a3999c-0ce1-4ea6-ab68-afcd6dc2e794'})})

test('invalid fields, header injection, unknown bands and invalid retry IDs are rejected',()=>{
  for (const body of [null,[],{...valid,email:'not-email'},{...valid,email:'one@example.com,two@example.com'},{...valid,name:'Name\r\nBcc: victim@example.com'},{...valid,message:' '},{...valid,band:'Invented'},{...valid,eventType:'Invented'},{...valid,date:'2027-02-30'},{...valid,message:'x'.repeat(2001)},{...valid,requestId:'not-a-uuid'},{...valid,website:'spam'}]) assert.ok(validateInquiry(body,bands).error)
  for (const attendance of ['0','-2','1.5','1000001','250 guests']) assert.ok(validateInquiry({...valid,attendance},bands).error)
})

test('missing or invalid sender configuration makes no network request',async()=>{
  let calls=0
  const fetchImpl=async()=>{calls++;throw new Error('unexpected')}
  for (const options of [{bands},{...configured,apiKey:undefined},{...configured,from:'person@example.com'}]) assert.equal((await sendInquiry(valid,{...options,fetchImpl})).status,503)
  assert.equal((await sendInquiry({...valid,website:'spam'},{...configured,fetchImpl})).status,400)
  assert.equal(calls,0)
})

test('every inquiry email goes only to Evan with the visitor as reply-to',async()=>{
  let sent
  const result=await sendInquiry({...valid,to:'attacker@example.com',bookingEmail:'attacker@example.com'},{...configured,fetchImpl:async(url,options)=>{
    assert.equal(url,'https://api.resend.com/emails')
    assert.equal(options.redirect,'error')
    assert.ok(options.signal)
    assert.ok(options.headers['Idempotency-Key'])
    sent=JSON.parse(options.body)
    return success()
  }})
  assert.equal(result.status,200)
  assert.equal(result.body.status,'accepted')
  assert.deepEqual(sent.to,['eranallo@echoplay.live'])
  assert.equal(sent.reply_to,valid.email)
  assert.equal(sent.cc,undefined)
  assert.equal(sent.bcc,undefined)
  assert.equal(result.body.bookingEmail,'eranallo@echoplay.live')
  assert.match(result.body.reference,/^EPL-[A-F0-9]{12}$/)
  assert.ok(!JSON.stringify(sent).includes('rec00000000000001'))
  assert.ok(!JSON.stringify(result).includes('booker@example.com'))
  const route=await readFile(new URL('../../app/api/inquiry/route.js',import.meta.url),'utf8')
  // Email and the Airtable save are both production-only, so previews never create real leads.
  assert.match(route,/const production = process\.env\.VERCEL_ENV === 'production'/)
  assert.match(route,/apiKey: production \?/)
  assert.match(route,/airtableToken: production/)
})

test('all event details survive in text and escaped HTML',async()=>{
  let sent
  const body={...valid,name:'A & B',message:'<img src=x onerror=alert(1)>\nA second line',attendance:'250',budget:'$2,000–$3,000',production:'House sound available.',inquirySource:'qr-landing:jambi'}
  await sendInquiry(body,{...configured,fetchImpl:async(_,request)=>{sent=JSON.parse(request.body);return success()}})
  for (const value of [body.message,body.budget,body.production,'250','qr-landing:jambi',body.venue,body.date,body.email]) assert.ok(sent.text.includes(value))
  assert.ok(sent.html.includes('&lt;img'))
  assert.ok(sent.html.includes('A &amp; B'))
  assert.ok(!sent.html.includes('<img src=x'))
})

test('a lost response can be retried with identical content and provider idempotency key',async()=>{
  const requests=[]
  const fetchImpl=async(_,request)=>{requests.push(request);if(requests.length===1)throw new Error('connection lost');return success()}
  assert.equal((await sendInquiry(valid,{...configured,fetchImpl})).status,502)
  assert.equal((await sendInquiry(valid,{...configured,fetchImpl})).status,200)
  assert.equal(requests[0].body,requests[1].body)
  assert.equal(requests[0].headers['Idempotency-Key'],requests[1].headers['Idempotency-Key'])
  const first=validateInquiry(valid,bands)
  const changed=validateInquiry({...valid,message:'Changed date details'},bands)
  assert.notEqual(bookingMessage(first.data,first.requestId).idempotencyKey,bookingMessage(changed.data,changed.requestId).idempotencyKey)
})

test('provider rejection, malformed receipt and network failure never report success or leak data',async()=>{
  for (const fetchImpl of [async()=>({ok:false}),async()=>({ok:true,json:async()=>({})}),async()=>({ok:true,json:async()=>({id:'not-a-receipt'})}),async()=>{throw new Error('secret upstream body')}]) {
    const events=[]
    const result=await sendInquiry(valid,{...configured,fetchImpl,log:event=>events.push(event)})
    assert.equal(result.status,502)
    assert.equal(result.body.success,undefined)
    assert.deepEqual(events,[{event:'unconfirmed'}])
    assert.ok(!JSON.stringify(result).includes('secret upstream'))
  }
})

// --- Airtable lead save ------------------------------------------------------
const airtable={...configured,airtableToken:'fixture-airtable-token'}
const AIRTABLE_TABLE='https://api.airtable.com/v0/appYUOoJgvRyZ7fLB/tbliRPed3vD70R476'
const isAirtable=url=>String(url).startsWith(AIRTABLE_TABLE)
const saved=()=>({ok:true,json:async()=>({records:[{id:'recAAAAAAAAAAAAAA',fields:{}}]})})
const none=()=>({ok:true,json:async()=>({records:[]})})
function fakeUpstream({email=success,lookup=none,create=saved}={}){
  const calls={email:[],lookup:[],create:[]}
  const fetchImpl=async(url,options={})=>{
    if(String(url)==='https://api.resend.com/emails'){calls.email.push(options);return email()}
    if(isAirtable(url)&&(options.method||'GET')==='GET'){calls.lookup.push(new URL(url));return lookup()}
    if(isAirtable(url)&&options.method==='POST'){calls.create.push(JSON.parse(options.body));return create()}
    throw new Error('unexpected request')
  }
  return {calls,fetchImpl}
}

test('each inquiry is saved to the Inquiries table with the form details as a new lead',async()=>{
  const {calls,fetchImpl}=fakeUpstream()
  const body={...valid,attendance:'250',budget:'$2,000',production:'We have house sound.',inquirySource:'qr-landing:jambi'}
  const result=await sendInquiry(body,{...airtable,fetchImpl,now:()=>new Date('2026-12-05T03:00:00Z')})
  assert.equal(result.status,200)
  assert.equal(calls.email.length,1)
  assert.equal(calls.create.length,1)
  const fields=calls.create[0].records[0].fields
  assert.deepEqual(fields,{
    fldZPMnvYxtkOBi5S:'2026-12-04',
    fldsG252Z5OS0g3YK:'Fixture Booker',
    fldfIO7gELkabUWcU:'booker@example.com',
    fldP52KTGs3oFRDVg:'New',
    fldDlsMWt6W4hpm4C:'EPL Booking',
    fldmPcrvKjKFuROK8:'Jambi QR landing',
    fldT6cKOeH09CFeSK:'Fixture only\n\nSound, lighting & stage: We have house sound.',
    fldPLQgS4DvSocTsX:`Website reference: ${result.body.reference}\nForm: qr-landing:jambi`,
    fld1DMPl1hnSQCZms:'Festival',
    fldfAt0lCbgEe2C5g:['rec00000000000001'],
    fldwgqtGCKfu981ah:'2027-05-08',
    fldJEEtJupuup4FXx:'Fixture venue',
    fldMoNPB9Ye7EUEAX:250,
    fldADXfGMT3afXB2Q:'$2,000',
  })
  assert.equal(calls.create[0].typecast,undefined)
  const response=JSON.stringify(result)
  for (const id of ['recAAAAAAAAAAAAAA','rec00000000000001','tbliRPed3vD70R476','appYUOoJgvRyZ7fLB','fld']) assert.ok(!response.includes(id))
})

test('event types and form sources map onto the existing Airtable choices',async()=>{
  const cases=[
    [{eventType:'Bar / Venue Show',inquirySource:'Contact page'},'Venue/Bar','Contact page'],
    [{eventType:'Corporate Event',inquirySource:'Band chooser'},'Corporate','Contact page'],
    [{eventType:'Private Event',inquirySource:'qr-landing:hub'},'Private Event','EPL Hub QR landing'],
    [{eventType:'Other',inquirySource:'qr-landing:unknown'},'Other','Other'],
    [{eventType:'',inquirySource:'Something else'},undefined,'Other'],
  ]
  for (const [extra,bookerType,source] of cases) {
    const {calls,fetchImpl}=fakeUpstream()
    await sendInquiry({...valid,...extra,band:''},{...airtable,fetchImpl})
    const fields=calls.create[0].records[0].fields
    assert.equal(fields.fld1DMPl1hnSQCZms,bookerType)
    assert.equal(fields.fldmPcrvKjKFuROK8,source)
    assert.equal(fields.fldfAt0lCbgEe2C5g,undefined,'no band link when the booker wants help choosing')
  }
})

test('the lead is still saved when the email fails, and the visitor sees success',async()=>{
  for (const email of [()=>({ok:false}),()=>{throw new Error('down')}]) {
    const events=[]
    const {calls,fetchImpl}=fakeUpstream({email})
    const result=await sendInquiry(valid,{...airtable,fetchImpl,log:event=>events.push(event)})
    assert.equal(result.status,200)
    assert.equal(result.body.success,true)
    assert.equal(calls.create.length,1)
    assert.deepEqual(events.map(e=>e.event).sort(),['airtable_saved','unconfirmed'])
  }
})

test('the email still sends when the Airtable save fails, and the visitor sees success',async()=>{
  for (const create of [()=>({ok:false}),()=>({ok:true,json:async()=>({records:[]})}),()=>{throw new Error('secret airtable body')}]) {
    const events=[]
    const {calls,fetchImpl}=fakeUpstream({create})
    const result=await sendInquiry(valid,{...airtable,fetchImpl,log:event=>events.push(event)})
    assert.equal(result.status,200)
    assert.equal(calls.email.length,1)
    assert.deepEqual(events.map(e=>e.event).sort(),['accepted','airtable_unconfirmed'])
    assert.ok(!JSON.stringify(result).includes('secret airtable'))
  }
})

test('the lead is still saved when the daily email cap is reached',async()=>{
  const {calls,fetchImpl}=fakeUpstream()
  const result=await sendInquiry(valid,{...airtable,reserve:async()=>{throw new Error('cap')},fetchImpl})
  assert.equal(result.status,200)
  assert.equal(calls.email.length,0)
  assert.equal(calls.create.length,1)
})

test('when both the email and the Airtable save fail, the visitor is told it was not confirmed',async()=>{
  const {fetchImpl}=fakeUpstream({email:()=>({ok:false}),create:()=>({ok:false})})
  const result=await sendInquiry(valid,{...airtable,fetchImpl})
  assert.equal(result.status,502)
  assert.equal(result.body.success,undefined)
  const limited=fakeUpstream({create:()=>({ok:false})})
  const capped=await sendInquiry(valid,{...airtable,reserve:async()=>{throw new Error('cap')},fetchImpl:limited.fetchImpl})
  assert.equal(capped.status,503)
})

test('a retried inquiry already in Airtable is not saved twice',async()=>{
  const {calls,fetchImpl}=fakeUpstream({lookup:()=>({ok:true,json:async()=>({records:[{id:'recBBBBBBBBBBBBBB'}]})})})
  const result=await sendInquiry(valid,{...airtable,fetchImpl})
  assert.equal(result.status,200)
  assert.equal(calls.create.length,0)
  assert.equal(calls.lookup.length,1)
  assert.equal(calls.lookup[0].searchParams.get('filterByFormula'),`FIND("Website reference: ${result.body.reference}", {Internal Notes})`)
  // A failed lookup never blocks saving.
  const broken=fakeUpstream({lookup:()=>({ok:false})})
  await sendInquiry(valid,{...airtable,fetchImpl:broken.fetchImpl})
  assert.equal(broken.calls.create.length,1)
})

test('Airtable alone is enough when email is not configured',async()=>{
  const {calls,fetchImpl}=fakeUpstream()
  const result=await sendInquiry(valid,{bands,airtableToken:'fixture-airtable-token',fetchImpl})
  assert.equal(result.status,200)
  assert.equal(calls.email.length,0)
  assert.equal(calls.create.length,1)
})
