/**
 * Zero-Dependency Server-Side Razorpay Payment Verification Server
 *
 * Run locally or deploy on Render / Railway / Fly.io / Cloud Run / VPS once Razorpay KYC is approved:
 *   RAZORPAY_KEY_ID=rzp_live_xxx RAZORPAY_KEY_SECRET=xxx RAZORPAY_WEBHOOK_SECRET=xxx node server/payments-server.mjs
 *
 * Endpoints:
 *   GET  /api/payments/status        - Health & key configuration status (never exposes secrets)
 *   POST /api/payments/create-order  - Creates a server-priced Razorpay Order (ignores client amount)
 *   POST /api/payments/verify        - Verifies HMAC-SHA256 signature + Razorpay API payment status
 *   POST /api/payments/webhook       - Verifies Razorpay webhook signature (`x-razorpay-signature`)
 */

import crypto from 'node:crypto';
import http from 'node:http';
import https from 'node:https';

const PORT = Number(process.env.PAYMENT_PORT || process.env.PORT || 8787);
const KEY_ID = (process.env.RAZORPAY_KEY_ID || '').trim();
const KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || '').trim();
const WEBHOOK_SECRET = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
const ALLOWED_ORIGINS = (process.env.PAYMENT_ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const MAX_BODY_BYTES = 64 * 1024;
const VALID_TIERS = new Set(['beginner', 'easy', 'medium', 'hard', 'expert']);

// Authoritative server-side pricing in smallest currency units (paise / cents)
const SERVER_PRICING = {
  single_level: {
    INR: { amount: 2900, display: '₹29' },
    USD: { amount: 49, display: '$0.49' },
  },
  tier_bundle: {
    INR: { amount: 7900, display: '₹79' },
    USD: { amount: 99, display: '$0.99' },
  },
  full_premium: {
    INR: { amount: 19900, display: '₹199' },
    USD: { amount: 249, display: '$2.49' },
  },
};

function isConfigured() {
  return Boolean(KEY_ID && KEY_SECRET);
}

function getCorsOrigin(reqOrigin) {
  if (!reqOrigin) return '';
  if (ALLOWED_ORIGINS.length === 0) return '';
  if (ALLOWED_ORIGINS.includes(reqOrigin)) return reqOrigin;
  return '';
}

function sendJson(res, status, data, reqOrigin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const allowOrigin = getCorsOrigin(reqOrigin);
  if (allowOrigin) {
    headers['Access-Control-Allow-Origin'] = allowOrigin;
    headers['Vary'] = 'Origin';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function razorpayRequest(method, path, bodyObj) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64');
    const req = https.request(
      {
        hostname: 'api.razorpay.com',
        port: 443,
        path,
        method,
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: 'application/json',
          ...(payload
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }
            : {}),
        },
        timeout: 12000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = {};
          try {
            json = JSON.parse(text);
          } catch {
            // Non-JSON response
          }
          resolve({ status: res.statusCode || 500, data: json });
        });
      },
    );
    req.on('timeout', () => {
      req.destroy(new Error('RAZORPAY_TIMEOUT'));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function safeHexEqual(expectedHex, providedHex) {
  if (typeof expectedHex !== 'string' || typeof providedHex !== 'string') return false;
  if (!/^[0-9a-f]+$/i.test(expectedHex) || !/^[0-9a-f]+$/i.test(providedHex)) return false;
  const a = Buffer.from(expectedHex.toLowerCase(), 'hex');
  const b = Buffer.from(providedHex.toLowerCase(), 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function validateSkuSelection(body) {
  const sku = body?.sku;
  const currency = body?.currency === 'USD' ? 'USD' : 'INR';
  if (!sku || !(sku in SERVER_PRICING)) {
    return { error: 'Invalid SKU.' };
  }
  const price = SERVER_PRICING[sku][currency];

  if (sku === 'single_level') {
    const levelId = Number(body?.levelId);
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 20) {
      return { error: 'Invalid levelId (must be integer 1–20).' };
    }
    return {
      sku,
      currency,
      amount: price.amount,
      amountDisplay: price.display,
      levelId,
      tier: undefined,
      title: `Level ${levelId} Guide`,
    };
  }

  if (sku === 'tier_bundle') {
    const tier = String(body?.tier || '');
    if (!VALID_TIERS.has(tier)) {
      return { error: 'Invalid tier pack.' };
    }
    const label = tier.charAt(0).toUpperCase() + tier.slice(1);
    return {
      sku,
      currency,
      amount: price.amount,
      amountDisplay: price.display,
      levelId: undefined,
      tier,
      title: `${label} Tier Pack`,
    };
  }

  return {
    sku: 'full_premium',
    currency,
    amount: price.amount,
    amountDisplay: price.display,
    levelId: undefined,
    tier: undefined,
    title: 'All 20 Levels Premium Pass',
  };
}

// Track verified payment IDs in memory (swap with persistent DB in multi-instance production)
const verifiedPayments = new Map();

const server = http.createServer(async (req, res) => {
  const reqOrigin = req.headers.origin || '';
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {}, reqOrigin);
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/payments/status') {
    const mode = !isConfigured()
      ? 'unconfigured'
      : KEY_ID.startsWith('rzp_live_')
        ? 'live'
        : 'test';
    sendJson(
      res,
      200,
      {
        configured: isConfigured(),
        mode,
        reason: isConfigured()
          ? undefined
          : 'Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET after KYC approval.',
      },
      reqOrigin,
    );
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/payments/create-order') {
    if (!isConfigured()) {
      sendJson(
        res,
        503,
        {
          error:
            'Razorpay server credentials are not configured yet. Complete KYC approval and configure environment keys.',
        },
        reqOrigin,
      );
      return;
    }

    try {
      const raw = await readRawBody(req);
      const body = JSON.parse(raw.toString('utf8'));
      const selection = validateSkuSelection(body);
      if (selection.error) {
        sendJson(res, 400, { error: selection.error }, reqOrigin);
        return;
      }

      const receiptRef = `tlr_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
      const rzpOrder = await razorpayRequest('POST', '/v1/orders', {
        amount: selection.amount,
        currency: selection.currency,
        receipt: receiptRef,
        notes: {
          sku: selection.sku,
          levelId: selection.levelId ? String(selection.levelId) : '',
          tier: selection.tier || '',
        },
      });

      if (rzpOrder.status < 200 || rzpOrder.status >= 300 || !rzpOrder.data?.id) {
        sendJson(
          res,
          502,
          { error: rzpOrder.data?.error?.description || 'Failed to create Razorpay order.' },
          reqOrigin,
        );
        return;
      }

      sendJson(
        res,
        200,
        {
          orderId: rzpOrder.data.id,
          amount: rzpOrder.data.amount,
          currency: rzpOrder.data.currency,
          keyId: KEY_ID,
          sku: selection.sku,
          title: selection.title,
        },
        reqOrigin,
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { error: 'Request payload too large.' }, reqOrigin);
        return;
      }
      sendJson(res, 400, { error: 'Invalid create-order request.' }, reqOrigin);
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/payments/verify') {
    if (!isConfigured()) {
      sendJson(
        res,
        503,
        { verified: false, error: 'Razorpay verification is not configured on the server.' },
        reqOrigin,
      );
      return;
    }

    try {
      const raw = await readRawBody(req);
      const body = JSON.parse(raw.toString('utf8'));
      const orderId = String(body?.razorpay_order_id || '');
      const paymentId = String(body?.razorpay_payment_id || '');
      const signature = String(body?.razorpay_signature || '');

      if (!/^order_[A-Za-z0-9]+$/.test(orderId) || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
        sendJson(res, 400, { verified: false, error: 'Invalid Razorpay ID format.' }, reqOrigin);
        return;
      }

      // 1. Strict HMAC-SHA256 signature verification
      const expectedSig = crypto
        .createHmac('sha256', KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      if (!safeHexEqual(expectedSig, signature)) {
        sendJson(
          res,
          400,
          { verified: false, error: 'Payment signature mismatch. Access was not unlocked.' },
          reqOrigin,
        );
        return;
      }

      const selection = validateSkuSelection(body);
      if (selection.error) {
        sendJson(res, 400, { verified: false, error: selection.error }, reqOrigin);
        return;
      }

      // 2. Fetch authoritative payment & order status directly from Razorpay API
      const paymentRes = await razorpayRequest('GET', `/v1/payments/${encodeURIComponent(paymentId)}`);
      if (paymentRes.status < 200 || paymentRes.status >= 300) {
        sendJson(
          res,
          502,
          { verified: false, error: 'Could not confirm payment status with Razorpay.' },
          reqOrigin,
        );
        return;
      }

      const payment = paymentRes.data;
      if (
        payment.order_id !== orderId ||
        Number(payment.amount) !== selection.amount ||
        String(payment.currency).toUpperCase() !== selection.currency ||
        (payment.status !== 'captured' && payment.status !== 'authorized')
      ) {
        sendJson(
          res,
          400,
          {
            verified: false,
            error: 'Payment amount, order, or capture status did not match. Access remains locked.',
          },
          reqOrigin,
        );
        return;
      }

      const receipt = {
        id: paymentId,
        sku: selection.sku,
        title: selection.title,
        amountDisplay: selection.amountDisplay,
        method: 'razorpay',
        levelId: selection.levelId,
        tier: selection.tier,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        verified: true,
        paidAt: Date.now(),
      };

      verifiedPayments.set(paymentId, receipt);
      sendJson(res, 200, { verified: true, receipt }, reqOrigin);
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { verified: false, error: 'Request payload too large.' }, reqOrigin);
        return;
      }
      sendJson(res, 400, { verified: false, error: 'Invalid verification request.' }, reqOrigin);
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/payments/webhook') {
    if (!WEBHOOK_SECRET) {
      sendJson(res, 503, { error: 'Webhook secret not configured.' }, reqOrigin);
      return;
    }

    try {
      const raw = await readRawBody(req);
      const webhookSig = String(req.headers['x-razorpay-signature'] || '');
      const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(raw).digest('hex');

      if (!safeHexEqual(expected, webhookSig)) {
        sendJson(res, 400, { error: 'Invalid webhook signature.' }, reqOrigin);
        return;
      }

      const event = JSON.parse(raw.toString('utf8'));
      const paymentEntity = event?.payload?.payment?.entity;
      if (event?.event === 'payment.captured' && paymentEntity?.id) {
        verifiedPayments.set(String(paymentEntity.id), {
          id: String(paymentEntity.id),
          razorpayOrderId: String(paymentEntity.order_id || ''),
          razorpayPaymentId: String(paymentEntity.id),
          verified: true,
          status: 'captured',
          paidAt: Date.now(),
        });
      }

      sendJson(res, 200, { ok: true }, reqOrigin);
    } catch {
      sendJson(res, 400, { error: 'Invalid webhook payload.' }, reqOrigin);
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' }, reqOrigin);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[THE LAST ROOM Payments] Listening on :${PORT} · Razorpay configured: ${isConfigured()}`,
  );
});
