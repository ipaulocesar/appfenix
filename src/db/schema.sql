PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS gerentes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT,
    senha_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bancas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cidade TEXT NOT NULL,
    estado TEXT NOT NULL,
    status TEXT DEFAULT 'ativa',
    gerente_id INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gerente_id) REFERENCES gerentes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS cambistas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_completo TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    data_nascimento TEXT,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    numero_matricula TEXT,
    banca_id INTEGER NOT NULL,
    gerente_id INTEGER,
    status TEXT DEFAULT 'pendente',
    documento_identidade_url TEXT,
    comprovante_residencia_url TEXT,
    foto_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (banca_id) REFERENCES bancas(id) ON DELETE CASCADE,
    FOREIGN KEY (gerente_id) REFERENCES gerentes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ocorrencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    banca_id INTEGER NOT NULL,
    cambista_id INTEGER,
    tipo TEXT NOT NULL,
    descricao TEXT,
    data_ocorrencia TEXT NOT NULL,
    status TEXT DEFAULT 'registrada',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (banca_id) REFERENCES bancas(id) ON DELETE CASCADE,
    FOREIGN KEY (cambista_id) REFERENCES cambistas(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS upload_referencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cambista_id INTEGER NOT NULL,
    tipo TEXT NOT NULL,
    caminho_referencia TEXT NOT NULL,
    observacoes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cambista_id) REFERENCES cambistas(id) ON DELETE CASCADE
);

-- índices auxiliares
CREATE INDEX IF NOT EXISTS idx_cambistas_banca ON cambistas(banca_id);
CREATE INDEX IF NOT EXISTS idx_ocorrencias_banca ON ocorrencias(banca_id);
