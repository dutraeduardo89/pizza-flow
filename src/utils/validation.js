import { formatPhone } from './format.js';

export function sanitizeText(value, maxLength = 120) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

export function validateCustomerName(value) {
  const clean = sanitizeText(value, 60);
  if (!clean) return { valid: true, value: '', error: null };
  const letters = clean.match(/[a-zA-ZÀ-ÿ]/g) || [];
  if (clean.length < 2 || letters.length < 2) {
    return { valid: false, value: clean, error: 'Informe um nome válido (mínimo 2 letras) ou deixe em branco.' };
  }
  return { valid: true, value: clean, error: null };
}

export function validateAddress(value) {
  const clean = sanitizeText(value, 140);
  if (!clean) {
    return { valid: false, value: '', error: 'Informe o endereço de entrega.' };
  }
  if (clean.length < 5) {
    return { valid: false, value: clean, error: 'Endereço muito curto. Informe rua e número.' };
  }
  return { valid: true, value: clean, error: null };
}

export function validatePhone(value) {
  const digits = normalizePhone(value);
  if (!digits) {
    return { valid: false, normalized: '', formatted: '', error: 'Informe o telefone para contato.' };
  }
  if (digits.length !== 10 && digits.length !== 11) {
    return {
      valid: false,
      normalized: digits,
      formatted: formatPhone(digits),
      error: 'Telefone deve ter 10 ou 11 dígitos com DDD.',
    };
  }
  if (/^(\d)\1+$/.test(digits)) {
    return {
      valid: false,
      normalized: digits,
      formatted: formatPhone(digits),
      error: 'Informe um número de telefone real.',
    };
  }
  return { valid: true, normalized: digits, formatted: formatPhone(digits), error: null };
}

export function validateNotes(value) {
  const clean = sanitizeText(value, 160);
  return { valid: true, value: clean, error: null };
}

export function validatePrice(value) {
  const raw = typeof value === 'number' ? String(value) : String(value || '').trim();
  if (!raw) return { valid: false, value: 0, error: 'Informe o preço.' };
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return { valid: false, value: 0, error: 'Preço inválido. Use números positivos (ex.: 48,50).' };
  }
  const numeric = Math.round(Number(normalized) * 100) / 100;
  if (!Number.isFinite(numeric) || numeric < 1 || numeric > 9999.99) {
    return { valid: false, value: 0, error: 'O preço deve estar entre R$ 1,00 e R$ 9.999,99.' };
  }
  return { valid: true, value: numeric, error: null };
}

export function validateQuantity(value) {
  const numeric = Number(value);
  if (!Number.isSafeInteger(numeric) || numeric < 1 || numeric > 20) {
    return { valid: false, value: 0, error: 'Quantidade deve ser um número inteiro entre 1 e 20.' };
  }
  return { valid: true, value: numeric, error: null };
}

export function validateProduct(input, existingProducts = [], editingId = null) {
  const name = sanitizeText(input?.name, 60);
  const category = sanitizeText(input?.category, 30);
  const description = sanitizeText(input?.description, 140);
  const priceCheck = validatePrice(input?.price);
  const stock = Boolean(input?.stock);
  const errors = {};

  if (!name || name.length < 2) {
    errors.name = 'Nome do produto deve ter entre 2 e 60 caracteres.';
  } else {
    const lower = name.toLocaleLowerCase('pt-BR');
    const duplicate = existingProducts.some(
      p => p.id !== editingId && sanitizeText(p.name, 60).toLocaleLowerCase('pt-BR') === lower
    );
    if (duplicate) errors.name = 'Já existe um produto com esse nome no cardápio.';
  }

  if (!category || category.length < 2) {
    errors.category = 'Informe uma categoria válida.';
  }

  if (!priceCheck.valid) {
    errors.price = priceCheck.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: {
      name,
      category,
      description,
      price: priceCheck.value,
      stock,
    },
  };
}

export function validateLogin(identifier, password) {
  const cleanId = sanitizeText(identifier, 80);
  const rawPass = typeof password === 'string' ? password : '';
  const errors = {};

  if (!cleanId) {
    errors.identifier = 'Informe seu e-mail ou usuário.';
  } else {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanId);
    const isUsername = /^[a-zA-Z0-9._-]{3,40}$/.test(cleanId);
    if (!isEmail && !isUsername) {
      errors.identifier = 'Use um e-mail válido ou usuário (3–40 caracteres sem espaços).';
    }
  }

  if (!rawPass.trim()) {
    errors.password = 'Informe a senha de demonstração.';
  } else if (rawPass.length < 4 || rawPass.length > 64) {
    errors.password = 'A senha deve ter entre 4 e 64 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    operatorName: cleanId.includes('@') ? cleanId.split('@')[0] : cleanId,
  };
}
