import crypto from 'node:crypto';

function encryptionKey() {
  const key = process.env.CPF_ENCRYPTION_KEY_BASE64;
  if (!key) throw new Error('CPF_ENCRYPTION_KEY_BASE64 não configurada.');
  const buffer = Buffer.from(key, 'base64');
  if (buffer.length !== 32) throw new Error('A chave AES deve conter exatamente 32 bytes em Base64.');
  return buffer;
}

function hmacKey() {
  if (!process.env.CPF_HMAC_KEY) throw new Error('CPF_HMAC_KEY não configurada.');
  return process.env.CPF_HMAC_KEY;
}

export function normalizarCpf(cpf) {
  return String(cpf || '').replace(/\D/g, '');
}

export function criptografarCpf(cpf) {
  const normalizado = normalizarCpf(cpf);
  if (normalizado.length !== 11) throw new Error('CPF deve conter 11 dígitos.');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(normalizado, 'utf8'), cipher.final()]);
  return {
    cpf_criptografado: encrypted,
    cpf_iv: iv,
    cpf_tag: cipher.getAuthTag(),
    cpf_hash: crypto.createHmac('sha256', hmacKey()).update(normalizado).digest()
  };
}

export function descriptografarCpf(row) {
  if (!row?.cpf_criptografado) return null;
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), row.cpf_iv);
  decipher.setAuthTag(row.cpf_tag);
  return Buffer.concat([
    decipher.update(row.cpf_criptografado),
    decipher.final()
  ]).toString('utf8');
}
