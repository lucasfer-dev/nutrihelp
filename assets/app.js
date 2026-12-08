'use strict';

/* ---------------------------------------------------------------
   NutriHelp - Sprint 4
   Menu, filtros de famílias, cadastro de família e validação
   do formulário "Fale Conosco".
   --------------------------------------------------------------- */

const normalize = value =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/* Mostra ou esconde a mensagem de erro de um campo. */
/* O espaco da mensagem fica sempre reservado no layout: mostrar ou
   esconder um erro nao desloca os campos nem o botao de envio. */
function setFieldError(field, errorId, message) {
  const box = document.querySelector('#' + errorId);
  if (!box) return false;
  box.textContent = message || '';
  box.classList.toggle('is-shown', Boolean(message));
  if (message) {
    field.setAttribute('aria-invalid', 'true');
    field.classList.add('is-invalid');
  } else {
    field.removeAttribute('aria-invalid');
    field.classList.remove('is-invalid');
  }
  return !message;
}

/* ============================ MENU ============================ */
const menu = document.querySelector('.menu');
const nav = document.querySelector('#navegacao');
if (menu && nav) {
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      menu.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      menu.focus();
    }
  });
}

/* ==================== PÁGINA DE FAMÍLIAS ====================== */
const search = document.querySelector('#busca');

if (search) {
  const priority = document.querySelector('#prioridade');
  const tbody = document.querySelector('tbody');
  const counter = document.querySelector('#count');
  const empty = document.querySelector('#empty');

  function filterFamilies() {
    const rows = [...tbody.querySelectorAll('tr')];
    let total = 0;
    rows.forEach(row => {
      const matchesName = normalize('Família ' + row.dataset.name).includes(normalize(search.value));
      const matchesPriority = priority.value === '' || row.dataset.priority === priority.value;
      row.hidden = !matchesName || !matchesPriority;
      if (!row.hidden) total++;
    });
    counter.textContent = `${total} ${total === 1 ? 'família encontrada' : 'famílias encontradas'}`;
    empty.hidden = total !== 0;
  }

  search.addEventListener('input', filterFamilies);
  priority.addEventListener('change', filterFamilies);

  /* ---- Ficha da família (delegacao: funciona nas linhas novas) ---- */
  const dialog = document.querySelector('#ficha');

  tbody.addEventListener('click', event => {
    const button = event.target.closest('.detail');
    if (!button) return;
    document.querySelector('#family-title').textContent = `Família ${button.dataset.family}`;
    const list = document.querySelector('#family-data');
    list.replaceChildren();
    [['Integrantes', button.dataset.people],
     ['Prioridade', button.dataset.level],
     ['Situação', button.dataset.status]].forEach(([key, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = key;
      dd.textContent = value;
      list.append(dt, dd);
    });
    dialog.showModal();
  });

  dialog.querySelector('.close').addEventListener('click', () => dialog.close());

  /* ---- Limpar filtros ---- */
  const clear = document.querySelector('#limpar-filtros');
  const updateClear = () => { clear.hidden = !search.value && !priority.value; };
  search.addEventListener('input', updateClear);
  priority.addEventListener('change', updateClear);
  clear.addEventListener('click', () => {
    search.value = '';
    priority.value = '';
    filterFamilies();
    updateClear();
    search.focus();
  });

  /* ================================================================
     NOVA FUNCIONALIDADE DA SPRINT 4
     Cadastro de família com validação, inserção na tabela e
     persistência na sessão do navegador.
     ================================================================ */
  const familyForm = document.querySelector('#family-form');

  if (familyForm) {
    const STORAGE_KEY = 'nutrihelp:familias';
    const badgeClass = { 'Alta': 'high', 'Media': 'medium', 'Média': 'medium', 'Regular': 'regular' };

    const fName = document.querySelector('#f-nome');
    const fPeople = document.querySelector('#f-integrantes');
    const fPriority = document.querySelector('#f-prioridade');
    const fStatus = document.querySelector('#f-situacao');
    const summary = document.querySelector('#family-resumo');
    const feedback = document.querySelector('#family-feedback');

    /* Próximo código livre (F001, F002, ...). */
    function nextCode() {
      const codes = [...tbody.querySelectorAll('tr')]
        .map(row => parseInt(String(row.id).replace(/\D/g, ''), 10))
        .filter(Number.isFinite);
      const next = (codes.length ? Math.max(...codes) : 0) + 1;
      return 'F' + String(next).padStart(3, '0');
    }

    function addRow(family, persist) {
      const row = document.createElement('tr');
      row.id = family.code;
      row.dataset.name = normalize(family.name);
      row.dataset.priority = family.priority;

      const cellName = document.createElement('td');
      const strong = document.createElement('strong');
      strong.textContent = 'Família ' + family.name;
      const small = document.createElement('small');
      small.textContent = family.code;
      cellName.append(strong, small);

      const cellPeople = document.createElement('td');
      cellPeople.textContent = family.people + (family.people === 1 ? ' integrante' : ' integrantes');

      const cellPriority = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = 'badge ' + (badgeClass[family.priority] || 'regular');
      badge.textContent = family.priority;
      cellPriority.append(badge);

      const cellStatus = document.createElement('td');
      cellStatus.textContent = family.status;

      const cellAction = document.createElement('td');
      const button = document.createElement('button');
      button.className = 'text-button detail';
      button.textContent = 'Ver ficha';
      button.dataset.family = family.name;
      button.dataset.people = String(family.people);
      button.dataset.level = family.priority;
      button.dataset.status = family.status;
      cellAction.append(button);

      row.append(cellName, cellPeople, cellPriority, cellStatus, cellAction);
      row.classList.add('row-new');
      tbody.append(row);

      if (persist) {
        const saved = loadSaved();
        saved.push(family);
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (e) { /* sessão indisponível */ }
      }
      return row;
    }

    function loadSaved() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        const data = raw ? JSON.parse(raw) : [];
        return Array.isArray(data) ? data : [];
      } catch (e) {
        return [];
      }
    }

    /* Restaura o que foi cadastrado antes de recarregar a página. */
    loadSaved().forEach(family => {
      if (!document.querySelector('#' + family.code)) addRow(family, false);
    });
    filterFamilies();

    /* --------------------- Validação do cadastro --------------------- */
    function validateName() {
      const value = fName.value.trim();
      if (!value) return setFieldError(fName, 'erro-f-nome', 'Informe o sobrenome da família.');
      if (!/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'\- ]*$/.test(value)) {
        return setFieldError(fName, 'erro-f-nome', 'Use apenas letras, espaço, apóstrofo ou hífen.');
      }
      if (value.replace(/[^A-Za-zÀ-ÿ]/g, '').length < 2) {
        return setFieldError(fName, 'erro-f-nome', 'O sobrenome precisa de duas letras.');
      }
      const exists = [...tbody.querySelectorAll('tr')]
        .some(row => row.dataset.name === normalize(value));
      if (exists) return setFieldError(fName, 'erro-f-nome', 'Já existe uma família com esse sobrenome.');
      return setFieldError(fName, 'erro-f-nome', '');
    }

    function validatePeople() {
      const value = fPeople.value.trim();
      if (!value) return setFieldError(fPeople, 'erro-f-integrantes', 'Informe o número de integrantes.');
      const number = Number(value);
      if (!Number.isInteger(number)) {
        return setFieldError(fPeople, 'erro-f-integrantes', 'Use um número inteiro.');
      }
      if (number < 1 || number > 20) {
        return setFieldError(fPeople, 'erro-f-integrantes', 'O valor deve estar entre 1 e 20.');
      }
      return setFieldError(fPeople, 'erro-f-integrantes', '');
    }

    const validatePriority = () =>
      setFieldError(fPriority, 'erro-f-prioridade', fPriority.value ? '' : 'Selecione a prioridade.');

    const validateStatus = () =>
      setFieldError(fStatus, 'erro-f-situacao', fStatus.value ? '' : 'Selecione a situação.');

    fName.addEventListener('blur', validateName);
    fPeople.addEventListener('blur', validatePeople);
    fPriority.addEventListener('change', validatePriority);
    fStatus.addEventListener('change', validateStatus);
    familyForm.addEventListener('input', () => { feedback.hidden = true; });

    familyForm.addEventListener('submit', event => {
      event.preventDefault();
      feedback.hidden = true;

      const checks = [
        [validateName(), fName],
        [validatePeople(), fPeople],
        [validatePriority(), fPriority],
        [validateStatus(), fStatus]
      ];
      const invalid = checks.filter(([ok]) => !ok);

      if (invalid.length) {
        summary.textContent = invalid.length === 1
          ? 'Corrija 1 campo para cadastrar a família.'
          : `Corrija ${invalid.length} campos para cadastrar a família.`;
        summary.hidden = false;
        invalid[0][1].focus();
        return;
      }

      summary.hidden = true;

      const family = {
        code: nextCode(),
        name: fName.value.trim().replace(/\s+/g, ' '),
        people: Number(fPeople.value),
        priority: fPriority.value,
        status: fStatus.value
      };

      const row = addRow(family, true);
      familyForm.reset();
      filterFamilies();
      updateClear();

      feedback.textContent = `Família ${family.name} cadastrada com o código ${family.code}.`;
      feedback.hidden = false;
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      feedback.focus();
    });

    document.querySelector('#f-limpar').addEventListener('click', () => {
      familyForm.reset();
      [[fName, 'erro-f-nome'], [fPeople, 'erro-f-integrantes'],
       [fPriority, 'erro-f-prioridade'], [fStatus, 'erro-f-situacao']]
        .forEach(([field, id]) => setFieldError(field, id, ''));
      summary.hidden = true;
      feedback.hidden = true;
      fName.focus();
    });
  }
}

/* ================= FALE CONOSCO: VALIDAÇÃO ==================== */
const form = document.querySelector('#contact-form');

if (form) {
  const MAX_MESSAGE = 500;

  const name = document.querySelector('#nome');
  const email = document.querySelector('#email');
  const subject = document.querySelector('#assunto');
  const message = document.querySelector('#mensagem');
  const chars = document.querySelector('#chars');
  const summary = document.querySelector('#form-resumo');
  const feedback = document.querySelector('#form-feedback');

  /* --- Nome completo: não vazio, nome + sobrenome, 2+ letras cada --- */
  function validateName() {
    const value = name.value.trim().replace(/\s+/g, ' ');
    if (!value) {
      return setFieldError(name, 'erro-nome', 'O nome completo não pode ficar em branco.');
    }
    if (!/^[A-Za-zÀ-ÿ'\- ]+$/.test(value)) {
      return setFieldError(name, 'erro-nome', 'Use apenas letras, espaço, apóstrofo ou hífen.');
    }
    const parts = value.split(' ').filter(Boolean);
    if (parts.length < 2) {
      return setFieldError(name, 'erro-nome', 'Informe também o sobrenome.');
    }
    const short = parts.find(part => part.replace(/[^A-Za-zÀ-ÿ]/g, '').length < 2);
    if (short) {
      return setFieldError(name, 'erro-nome', 'Cada nome precisa de ao menos duas letras.');
    }
    return setFieldError(name, 'erro-nome', '');
  }

  /* --- E-mail: não vazio e em formato válido --- */
  function validateEmail() {
    const value = email.value.trim();
    if (!value) {
      return setFieldError(email, 'erro-email', 'O e-mail não pode ficar em branco.');
    }
    const pattern = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
    if (!pattern.test(value)) {
      return setFieldError(email, 'erro-email', 'Digite um e-mail válido: nome@dominio.com.');
    }
    return setFieldError(email, 'erro-email', '');
  }

  const validateSubject = () =>
    setFieldError(subject, 'erro-assunto', subject.value ? '' : 'Selecione um assunto.');

  /* --- Mensagem: não vazia e no máximo 500 caracteres --- */
  function validateMessage() {
    const value = message.value.trim();
    if (!value) {
      return setFieldError(message, 'erro-mensagem', 'A descrição não pode ficar em branco.');
    }
    if (message.value.length > MAX_MESSAGE) {
      return setFieldError(message, 'erro-mensagem',
        `Limite de ${MAX_MESSAGE} caracteres excedido.`);
    }
    return setFieldError(message, 'erro-mensagem', '');
  }

  /* Contador de caracteres. */
  function updateCounter() {
    const used = message.value.length;
    chars.textContent = `${used} / ${MAX_MESSAGE} caracteres`;
    chars.classList.toggle('chars-warning', used >= MAX_MESSAGE - 50);
  }

  message.addEventListener('input', updateCounter);
  updateCounter();

  name.addEventListener('blur', validateName);
  email.addEventListener('blur', validateEmail);
  subject.addEventListener('change', validateSubject);
  message.addEventListener('blur', validateMessage);

  form.addEventListener('input', () => { feedback.hidden = true; });

  form.addEventListener('submit', event => {
    event.preventDefault();
    feedback.hidden = true;

    const checks = [
      [validateName(), name],
      [validateEmail(), email],
      [validateSubject(), subject],
      [validateMessage(), message]
    ];
    const invalid = checks.filter(([ok]) => !ok);

    if (invalid.length) {
      summary.textContent = invalid.length === 1
        ? 'Corrija 1 campo para enviar a mensagem.'
        : `Corrija ${invalid.length} campos para enviar a mensagem.`;
      summary.hidden = false;
      invalid[0][1].focus();
      return;
    }

    summary.hidden = true;
    form.reset();
    updateCounter();
    feedback.textContent = 'Dados validados com sucesso. Esta é uma demonstração acadêmica: nenhuma mensagem foi enviada ou armazenada.';
    feedback.hidden = false;
    feedback.focus();
  });
}
