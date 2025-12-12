import Fastify from 'fastify';
import { getPool, query } from '../../shared/db';
import { log } from '../../shared/logger';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import crypto, { createPrivateKey, createPublicKey, KeyObject } from 'crypto';
import { User } from './types';

const server = Fastify({ logger: false });
const pool = getPool();
const privateKeyPem = fs.readFileSync(process.env.JWT_PRIVATE_KEY_PATH || './secrets/jwt_private.pem', 'utf8');
const publicKeyPem = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH || './secrets/jwt_public.pem', 'utf8');

function loadPrivateKey(pem: string): KeyObject {
  try {
    return createPrivateKey({ key: pem, format: 'pem', type: 'pkcs1' });
  } catch {
    return createPrivateKey({ key: pem, format: 'pem', type: 'pkcs8' });
  }
}

function loadPublicKey(pem: string): KeyObject {
  try {
    return createPublicKey({ key: pem, format: 'pem', type: 'pkcs1' });
  } catch {
    return createPublicKey({ key: pem, format: 'pem', type: 'spki' });
  }
}

const privateKey: KeyObject = loadPrivateKey(privateKeyPem);
const publicKey: KeyObject = loadPublicKey(publicKeyPem);
let metrics = { logins: 0 };

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.post('/auth/login', async (req, reply) => {
  const { email, password } = req.body as any;
  const res = await query('SELECT * FROM users WHERE email=$1', [email]);
  const user: User | undefined = res.rows[0];
  if (!user || user.password_hash !== hashPassword(password)) {
    reply.code(401);
    return { error: 'invalid credentials' };
  }
  const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, privateKey, { algorithm: 'RS256', expiresIn: '1h' });
  metrics.logins += 1;
  return { token };
});

server.get('/auth/me', async (req, reply) => {
  const auth = req.headers['authorization'];
  if (!auth) { reply.code(401); return { error: 'missing' }; }
  const token = auth.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, publicKey, { algorithms: ['RS256'] }) as any;
    return { user: { id: decoded.sub, email: decoded.email, role: decoded.role } };
  } catch (e) {
    reply.code(401);
    return { error: 'invalid token' };
  }
});

server.listen({ port: 3001, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'auth start failed', { err });
    process.exit(1);
  }
  log('info', 'auth up', { address });
});

function hashPassword(pwd: string): string {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}


