const form = document.querySelector('#registration-form');
const status = document.querySelector('#form-status');
const cancelButton = document.querySelector('#cancel-button');

const onlyDigits = (value) => value.replace(/\D/g, '');

/* ---------- Regras de validação (conforme o desafio) ---------- */

// Telefone: DDD + número (10 ou 11 números no total). Não pode ter letras.
function validatePhone(value) {
  if (/[a-zA-ZÀ-ÿ]/.test(value)) return false;
  const digits = onlyDigits(value);
  if (digits.length !== 10 && digits.length !== 11) return false;
  return Number(digits.slice(0, 2)) >= 11; // DDD não começa com 0 e não existe DDD 10
}

// E-mail: formato nome@dominio.com
function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

// CPF: 11 números e dígitos verificadores corretos
function validateCPF(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const checkDigit = (length) => {
    let sum = 0;
    for (let i = 0; i < length; i += 1) sum += Number(cpf[i]) * (length + 1 - i);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return checkDigit(9) === Number(cpf[9]) && checkDigit(10) === Number(cpf[10]);
}

// Data de nascimento: data que existe (31/02 não existe) e que não está no futuro
function validateBirthDate(value) {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const exists =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists && date <= new Date();
}

/* ---------- Campos validados ---------- */

const fields = {
  birthDate: {
    element: document.querySelector('#birth-date'),
    error: document.querySelector('#birth-date-error'),
    test: validateBirthDate,
    message: 'Informe uma data válida, que não esteja no futuro (DD/MM/AAAA).',
  },
  cpf: {
    element: document.querySelector('#cpf'),
    error: document.querySelector('#cpf-error'),
    test: validateCPF,
    message: 'Insira um CPF válido.',
  },
  email: {
    element: document.querySelector('#email'),
    error: document.querySelector('#email-error'),
    test: validateEmail,
    message: 'Insira um e-mail válido.',
  },
  phone: {
    element: document.querySelector('#phone'),
    error: document.querySelector('#phone-error'),
    test: validatePhone,
    message: 'Insira um número de telefone válido.',
  },
};

const REQUIRED_MESSAGE = 'Este campo é obrigatório.';

function validateField(name) {
  const { element, error, test, message } = fields[name];
  const value = element.value.trim();
  const isEmpty = value.length === 0;
  const valid = !isEmpty && test(value);

  element.setAttribute('aria-invalid', String(!valid));
  error.textContent = valid ? '' : isEmpty ? REQUIRED_MESSAGE : message;
  return valid;
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

Object.entries(fields).forEach(([name, { element }]) => {
  element.addEventListener('blur', () => validateField(name));
  element.addEventListener('input', () => {
    if (element.getAttribute('aria-invalid') === 'true') validateField(name);
  });
});

/* ---------- Máscaras ---------- */

fields.cpf.element.addEventListener('input', (event) => {
  const digits = onlyDigits(event.target.value).slice(0, 11);
  event.target.value = digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
});

fields.birthDate.element.addEventListener('input', (event) => {
  const digits = onlyDigits(event.target.value).slice(0, 8);
  event.target.value = digits.replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2');
});

function formatPhone(digits) {
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  const area = digits.slice(0, 2);
  const rest = digits.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  return rest.length > split
    ? `(${area}) ${rest.slice(0, split)}-${rest.slice(split)}`
    : `(${area}) ${rest}`;
}

fields.phone.element.addEventListener('input', (event) => {
  event.target.value = formatPhone(onlyDigits(event.target.value).slice(0, 11));
});

/* ---------- Envio e cancelamento ---------- */

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const names = Object.keys(fields);
  const results = names.map((name) => validateField(name));
  const firstInvalid = results.indexOf(false);

  if (firstInvalid !== -1) {
    setStatus('Corrija os campos destacados para continuar.', true);
    fields[names[firstInvalid]].element.focus();
    return;
  }

  setStatus('Dados válidos. Esta demonstração não envia nem armazena suas informações.');
});

cancelButton.addEventListener('click', () => {
  form.reset();
  Object.values(fields).forEach(({ element, error }) => {
    element.removeAttribute('aria-invalid');
    error.textContent = '';
  });
  setStatus('');
});