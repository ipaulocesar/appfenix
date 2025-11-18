const STORAGE_KEY = 'appfenix.prospect.uploads';
const authenticatedManager = {
  id: 'gerente-903',
  banca: 'Banca Operacional Norte'
};

const state = {
  uploads: {
    environmentImage: null,
    documentImage: null,
    evidenceVideo: null
  },
  storedUploads: loadStoredUploads(),
  lastSubmission: null
};

const uploadLabels = {
  environmentImage: 'Imagem do ambiente',
  documentImage: 'Imagem de documento',
  evidenceVideo: 'Vídeo da ocorrência'
};

function loadStoredUploads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.error('Falha ao carregar uploads locais', error);
    return {};
  }
}

function persistUploads() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.uploads));
    state.storedUploads = loadStoredUploads();
  } catch (error) {
    console.error('Falha ao salvar uploads locais', error);
  }
}

function bytesToSize(bytes = 0) {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  const parts = [];
  if (digits.length > 0) {
    parts.push('(' + digits.substring(0, Math.min(2, digits.length)));
    if (digits.length >= 3) {
      parts[0] += ') ';
      const hasElevenDigits = digits.length === 11;
      const middleEnd = hasElevenDigits ? 7 : Math.min(6, digits.length);
      const middle = digits.substring(2, middleEnd);
      const end = digits.substring(middleEnd);
      if (middle) {
        parts.push(middle);
      }
      if (end) {
        parts.push('-' + end);
      }
    }
  }
  return parts.join('') || digits;
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 10 || digits.length === 11;
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch (error) {
    return false;
  }
}

function renderUploadCards(target, uploadsObject, emptyMessage) {
  const container = document.querySelector(target);
  if (!container) return;
  const entries = Object.entries(uploadsObject || {}).filter(([, value]) => value);
  if (!entries.length) {
    container.innerHTML = `<p class="helper">${emptyMessage}</p>`;
    return;
  }
  container.innerHTML = entries
    .map(([key, file]) => {
      return `<div class="upload-card">
        <strong>${uploadLabels[key] || key}</strong>
        <span>${file.name || 'Arquivo desconhecido'}</span><br/>
        <span class="helper">${file.type || 'tipo n/d'} • ${bytesToSize(file.size)}</span><br/>
        <span class="helper">URL salvo: ${file.url || 'Não disponível após recarregar'}</span>
      </div>`;
    })
    .join('');
}

function clearObjectUrls() {
  Object.values(state.uploads).forEach((file) => {
    if (file?.objectUrl) {
      URL.revokeObjectURL(file.objectUrl);
    }
  });
}

function handleUploadChange(event) {
  const input = event.target;
  const key = input.dataset.uploadKey;
  if (!key) return;
  const file = input.files && input.files[0];
  if (!file) {
    if (state.uploads[key]?.objectUrl) {
      URL.revokeObjectURL(state.uploads[key].objectUrl);
    }
    state.uploads[key] = null;
    persistUploads();
    renderUploadCards('#current-upload-list', state.uploads, 'Nenhum arquivo selecionado.');
    return;
  }
  const objectUrl = URL.createObjectURL(file);
  if (state.uploads[key]?.objectUrl) {
    URL.revokeObjectURL(state.uploads[key].objectUrl);
  }
  state.uploads[key] = {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    url: objectUrl,
    objectUrl
  };
  persistUploads();
  renderUploadCards('#current-upload-list', state.uploads, 'Nenhum arquivo selecionado.');
}

function hydrateForm() {
  const app = document.getElementById('app');
  app.innerHTML = `<section class="card">
    <header>
      <h1>Cadastro de Prospect - App Fênix</h1>
      <p>Preencha os dados do prospect e anexe evidências para acelerar a análise.</p>
    </header>

    <div class="manager-info">
      <div>
        <strong>Gerente autenticado</strong>
        <span>${authenticatedManager.id}</span>
      </div>
      <div>
        <strong>Banca associada</strong>
        <span>${authenticatedManager.banca}</span>
      </div>
    </div>

    <form id="prospect-form" novalidate>
      <fieldset class="form-grid">
        <label>
          Nome completo *
          <input name="fullName" type="text" required placeholder="Informe o nome" />
        </label>
        <label>
          Documento (CPF/CNPJ) *
          <input name="documentId" type="text" required placeholder="000.000.000-00" maxlength="18" />
        </label>
        <label>
          E-mail
          <input name="email" type="email" placeholder="contato@empresa.com" />
        </label>
        <label>
          Telefone *
          <input name="phone" type="tel" required placeholder="(11) 99999-9999" pattern="\\(\\d{2}\\) \\d{4,5}-\\d{4}" />
          <span class="helper">Formato automático aplicado (DDD + número).</span>
        </label>
        <label>
          Link de localização *
          <input name="locationUrl" type="url" required placeholder="https://maps.app/..." />
        </label>
        <label>
          Grau do ocorrido *
          <select name="occurrenceDegree" required>
            <option value="">Selecione</option>
            <option value="baixo">Baixo</option>
            <option value="medio">Médio</option>
            <option value="alto">Alto</option>
            <option value="critico">Crítico</option>
          </select>
        </label>
      </fieldset>

      <fieldset>
        <label>
          Ocorridos *
          <textarea name="occurrences" required placeholder="Descreva os fatos relevantes, datas e responsáveis."></textarea>
        </label>
      </fieldset>

      <fieldset>
        <label class="checkbox-field">
          <input type="checkbox" name="hasDebt" id="hasDebt" />
          Possui dívida?
        </label>
        <div id="debtValueWrapper">
          <label>
            Valor da dívida (R$)
            <input name="debtValue" type="number" min="0" step="0.01" placeholder="0,00" />
          </label>
        </div>
      </fieldset>

      <fieldset class="form-grid">
        <label>
          ${uploadLabels.environmentImage}
          <input type="file" accept="image/*" data-upload-key="environmentImage" />
          <span class="helper">Limite de 1 arquivo em formatos comuns (JPG, PNG).</span>
        </label>
        <label>
          ${uploadLabels.documentImage}
          <input type="file" accept="image/*" data-upload-key="documentImage" />
        </label>
        <label>
          ${uploadLabels.evidenceVideo}
          <input type="file" accept="video/*" data-upload-key="evidenceVideo" />
          <span class="helper">MP4 ou MOV de até 60 MB.</span>
        </label>
      </fieldset>

      <div class="button-row">
        <button type="submit">Enviar cadastro</button>
      </div>
    </form>

    <section class="attachments">
      <h3>Anexos atuais</h3>
      <div id="current-upload-list" class="upload-list"></div>
      <h4>Últimos metadados salvos localmente</h4>
      <div id="stored-upload-list" class="upload-list"></div>
    </section>

    <div id="form-result"></div>
  </section>`;
}

function initFormBehaviour() {
  const form = document.getElementById('prospect-form');
  const hasDebtCheckbox = document.getElementById('hasDebt');
  const debtValueWrapper = document.getElementById('debtValueWrapper');
  const phoneInput = form.querySelector('input[name="phone"]');
  const resultContainer = document.getElementById('form-result');

  function toggleDebtField() {
    const isChecked = hasDebtCheckbox.checked;
    debtValueWrapper.style.display = isChecked ? 'block' : 'none';
    const debtInput = debtValueWrapper.querySelector('input[name="debtValue"]');
    debtInput.required = isChecked;
    if (!isChecked) {
      debtInput.value = '';
    }
  }

  toggleDebtField();
  hasDebtCheckbox.addEventListener('change', toggleDebtField);

  phoneInput.addEventListener('input', (event) => {
    event.target.value = formatPhone(event.target.value);
  });

  Array.from(form.querySelectorAll('input[type="file"]')).forEach((input) => {
    input.addEventListener('change', handleUploadChange);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    resultContainer.innerHTML = '';

    const data = new FormData(form);
    const payload = {
      gerenteId: authenticatedManager.id,
      banca: authenticatedManager.banca,
      fullName: data.get('fullName')?.toString().trim(),
      documentId: data.get('documentId')?.toString().trim(),
      email: data.get('email')?.toString().trim() || null,
      phone: data.get('phone')?.toString().trim(),
      locationUrl: data.get('locationUrl')?.toString().trim(),
      occurrenceDegree: data.get('occurrenceDegree'),
      occurrences: data.get('occurrences')?.toString().trim(),
      hasDebt: data.get('hasDebt') === 'on',
      debtValue: 0,
      uploads: Object.fromEntries(
        Object.entries(state.uploads).map(([key, file]) => [
          key,
          file
            ? {
                name: file.name,
                size: file.size,
                type: file.type,
                url: file.url
              }
            : null
        ])
      ),
      enviadoEm: new Date().toISOString()
    };

    if (payload.hasDebt) {
      const value = Number(data.get('debtValue'));
      if (Number.isNaN(value) || value <= 0) {
        showError('Informe um valor numérico válido para a dívida.');
        return;
      }
      payload.debtValue = value;
    }

    if (!isValidPhone(payload.phone || '')) {
      showError('Telefone inválido. Utilize DDD + número.');
      return;
    }

    if (!isValidUrl(payload.locationUrl || '')) {
      showError('Informe um link de localização válido (http ou https).');
      return;
    }

    const missingRequired = ['fullName', 'documentId', 'occurrences', 'occurrenceDegree'].filter(
      (key) => !payload[key]
    );
    if (missingRequired.length) {
      showError('Preencha todos os campos obrigatórios marcados com *.');
      return;
    }

    state.lastSubmission = payload;
    resultContainer.innerHTML = `<div class="alert success">Cadastro enviado com sucesso! Os metadados dos anexos foram vinculados ao gerente autenticado.</div>
      <div class="preview-area">
        <h3>Payload pronto para envio</h3>
        <pre>${JSON.stringify(payload, null, 2)}</pre>
      </div>`;

    form.reset();
    toggleDebtField();
    clearObjectUrls();
    state.uploads = {
      environmentImage: null,
      documentImage: null,
      evidenceVideo: null
    };
    persistUploads();
    renderUploadCards('#current-upload-list', state.uploads, 'Nenhum arquivo selecionado.');
  });

  function showError(message) {
    resultContainer.innerHTML = `<div class="alert error">${message}</div>`;
  }
}

function bootstrap() {
  hydrateForm();
  initFormBehaviour();
  renderUploadCards('#current-upload-list', state.uploads, 'Nenhum arquivo selecionado.');
  renderUploadCards('#stored-upload-list', state.storedUploads, 'Nenhum arquivo armazenado no navegador.');
}

bootstrap();
