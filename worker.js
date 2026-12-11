// মেস হিসাব: ফ্রি পুশ সার্ভার (Cloudflare Worker)। কার্ড ছাড়াই চলে।
// অ্যাপ বার্তা সেভ করে এখানে জানায়; এখানে লগইন যাচাই করে সবার ফোনে পুশ পাঠানো হয়।
// দরকারি সেটিং (Settings > Variables): SA_JSON (Secret, সার্ভিস অ্যাকাউন্ট ফাইলের পুরো লেখা)

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const jtxt = (s) => JSON.parse(new TextDecoder().decode(unb64u(s)));

let jwks = null, jwksAt = 0, access = null, accessExp = 0;

async function verifyIdToken(tok, pid) {
  const [h, p, sig] = String(tok).split('.');
  if (!h || !p || !sig) throw new Error('bad token');
  const hd = jtxt(h), pl = jtxt(p);
  if (hd.alg !== 'RS256') throw new Error('alg');
  if (!jwks || Date.now() - jwksAt > 3600e3) {
    jwks = await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json();
    jwksAt = Date.now();
  }
  const jwk = jwks.keys.find((k) => k.kid === hd.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(sig), enc.encode(h + '.' + p)))) throw new Error('sig');
  const now = Date.now() / 1000;
  if (pl.aud !== pid || pl.iss !== 'https://securetoken.google.com/' + pid || pl.exp < now || !pl.sub) throw new Error('claims');
  return pl.sub;
}

async function accessToken(sa) {
  if (access && Date.now() < accessExp) return access;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const body = b64u(enc.encode(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  })));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head + '.' + body)));
  const r = await (await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + head + '.' + body + '.' + sig,
  })).json();
  if (!r.access_token) throw new Error('oauth');
  access = r.access_token; accessExp = Date.now() + 50 * 60e3;
  return access;
}

const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { ...CORS, 'Content-Type': 'application/json' } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    try {
      const sa = JSON.parse(env.SA_JSON), pid = sa.project_id;
      const uid = await verifyIdToken((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''), pid);
      const { kind, id } = await req.json();
      if ((kind !== 'chat' && kind !== 'notice') || !/^[A-Za-z0-9]{10,40}$/.test(String(id))) return json({ error: 'bad input' }, 400);
      const col = kind === 'chat' ? 'chat' : 'notices';
      const at = await accessToken(sa);
      const H = { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' };
      const base = 'https://firestore.googleapis.com/v1/projects/' + pid + '/databases/(default)/documents';

      // বার্তাটা সত্যিই এই লোকের লেখা, নতুন, আর আগে পুশ হয়নি, তা যাচাই
      const dr = await fetch(base + '/' + col + '/' + id, { headers: H });
      if (!dr.ok) return json({ error: 'no doc' }, 404);
      const f = (await dr.json()).fields || {};
      if ((f.uid && f.uid.stringValue) !== uid) return json({ error: 'not yours' }, 403);
      if (f.pushed && f.pushed.booleanValue) return json({ ok: true, skipped: 'already' });
      const born = f.createdAt && Date.parse(f.createdAt.timestampValue);
      if (!born || Date.now() - born > 10 * 60e3) return json({ error: 'too old' }, 400);
      await fetch(base + '/' + col + '/' + id + '?updateMask.fieldPaths=pushed', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { pushed: { booleanValue: true } } }) });

      // সক্রিয় সদস্য আর তাদের ফোনের টোকেন
      const [ur, tr] = await Promise.all([
        fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'users' }], where: { fieldFilter: { field: { fieldPath: 'active' }, op: 'EQUAL', value: { booleanValue: true } } }, select: { fields: [{ fieldPath: 'active' }] } } }) }).then((r) => r.json()),
        fetch(base + '/fcmTokens?pageSize=200', { headers: H }).then((r) => r.json()),
      ]);
      const active = new Set((ur || []).filter((x) => x.document).map((x) => x.document.name.split('/').pop()));
      const targets = ((tr && tr.documents) || []).filter((d) => {
        const u = d.fields && d.fields.uid && d.fields.uid.stringValue;
        return u && u !== uid && active.has(u);
      }).slice(0, 40); // ফ্রি প্ল্যানে এক অনুরোধে ৫০ কলের সীমা

      const label = (f.label && f.label.stringValue) || '';
      const text = ((f.text && f.text.stringValue) || '').slice(0, 180);
      const data = { kind, title: (kind === 'notice' ? '⚠️ নতুন নোটিস — ' : '💬 ') + label, body: text, tag: kind === 'notice' ? 'notice-' + id : 'chat' };
      let sent = 0;
      await Promise.all(targets.map(async (d) => {
        const token = decodeURIComponent(d.name.split('/').pop());
        const r = await fetch('https://fcm.googleapis.com/v1/projects/' + pid + '/messages:send', {
          method: 'POST', headers: H,
          body: JSON.stringify({ message: { token, data, android: { priority: 'HIGH' }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }),
        });
        if (r.ok) sent++;
        else if (r.status === 404 || r.status === 400) await fetch('https://firestore.googleapis.com/v1/' + d.name, { method: 'DELETE', headers: H }); // মরা টোকেন
      }));
      return json({ ok: true, sent });
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 401);
    }
  },
};
const cap = window.Capacitor;
const PushNotifications = cap?.Plugins?.PushNotifications;

if (cap?.isNativePlatform() && PushNotifications) {
  PushNotifications.requestPermissions().then((res) => {
    if (res.receive === 'granted') {
      PushNotifications.register();
    }
  });

  PushNotifications.addListener('registration', (token) => {
    console.log('FCM Token:', token.value);
  });

  PushNotifications.addListener('registrationError', (err) => {
    console.error('Push registration error:', err);
  });

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('Push received:', notification);
  });
}
