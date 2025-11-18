const { useState, useEffect, useMemo, useCallback } = React;

const SESSION_KEY = 'app-fenix-session-token';
const ROUTES = {
  LOGIN: 'login',
  PANEL: 'pre-cadastro',
};

function useHashRoute(defaultRoute = ROUTES.LOGIN) {
  const readRoute = () => {
    const hash = window.location.hash.replace('#', '').trim();
    return hash || defaultRoute;
  };

  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const handler = () => setRoute(readRoute());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = useCallback((nextRoute) => {
    if (nextRoute === readRoute()) return;
    window.location.hash = `#${nextRoute}`;
  }, []);

  return { route, navigate };
}

function PublicRoute({ isAuthenticated, redirectTo, children }) {
  useEffect(() => {
    if (isAuthenticated) {
      window.location.hash = `#${redirectTo}`;
    }
  }, [isAuthenticated, redirectTo]);

  return isAuthenticated ? null : children;
}

function PrivateRoute({ isAuthenticated, fallback, children }) {
  if (!isAuthenticated) {
    return fallback;
  }
  return children;
}

function LoginForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const validate = useCallback(() => {
    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = 'Informe o usuário padrão (Admin).';
    if (!form.password.trim()) nextErrors.password = 'Informe a senha padrão (Admin).';
    if (
      form.username.trim() &&
      form.password.trim() &&
      (form.username !== 'Admin' || form.password !== 'Admin')
    ) {
      nextErrors.credentials = 'Usuário ou senha incorretos.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [form]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    if (!validate()) return;
    try {
      await onSubmit(form);
      setFeedback({ type: 'success', message: 'Login efetuado com sucesso!' });
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Falha ao autenticar.' });
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="username">Usuário</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          placeholder="Admin"
          disabled={loading}
        />
        {errors.username && <div className="error">{errors.username}</div>}
      </div>

      <div>
        <label htmlFor="password">Senha</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          placeholder="Admin"
          disabled={loading}
        />
        {errors.password && <div className="error">{errors.password}</div>}
      </div>

      <p className="helper-text">Use as credenciais padrão Admin/Admin para acessar.</p>
      {errors.credentials && <div className="error">{errors.credentials}</div>}
      {feedback && (
        <div className={feedback.type === 'success' ? 'success' : 'error'}>{feedback.message}</div>
      )}

      <button type="submit" disabled={loading}>
        {loading ? 'Validando...' : 'Entrar no painel'}
      </button>
    </form>
  );
}

function LoginPage({ onLogin }) {
  const [loading, setLoading] = useState(false);

  const handleLogin = async (credentials) => {
    setLoading(true);
    try {
      await onLogin(credentials);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Bem-vindo(a)!</h2>
      <p className="helper-text">
        Faça login para acessar o painel de pré-cadastro seguro do App Fênix.
      </p>
      <LoginForm onSubmit={handleLogin} loading={loading} />
    </div>
  );
}

function PreRegistrationPanel({ onLogout, user }) {
  return (
    <div className="card">
      <div className="badge">Sessão autenticada</div>
      <h2>Painel de Pré-cadastro</h2>
      <div className="panel">
        <p>
          Olá, <strong>{user}</strong>! Aqui você poderá cadastrar leads e preparar o funil antes
          da abertura oficial da plataforma.
        </p>
        <p>
          Nesta base inicial, protegemos o acesso via rotas privadas e uma sessão simples armazenada
          no navegador. O próximo passo é integrar com o backend definitivo.
        </p>
      </div>
      <button className="logout" onClick={onLogout}>
        Encerrar sessão
      </button>
    </div>
  );
}

function RouteGuardMessage({ onNavigate }) {
  return (
    <div className="card route-message">
      <p>Você precisa se autenticar para acessar esta página.</p>
      <button onClick={() => onNavigate(ROUTES.LOGIN)}>Ir para o login</button>
    </div>
  );
}

function App() {
  const { route, navigate } = useHashRoute();
  const [token, setToken] = useState(() => localStorage.getItem(SESSION_KEY));

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  const persistToken = (value) => {
    if (value) {
      localStorage.setItem(SESSION_KEY, value);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    setToken(value);
  };

  const authenticate = async (credentials) => {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || 'Não autorizado.');
    }
    persistToken(payload.token);
    navigate(ROUTES.PANEL);
  };

  const logout = () => {
    persistToken(null);
    navigate(ROUTES.LOGIN);
  };

  let page = null;
  if (route === ROUTES.LOGIN) {
    page = (
      <PublicRoute isAuthenticated={isAuthenticated} redirectTo={ROUTES.PANEL}>
        <LoginPage onLogin={authenticate} />
      </PublicRoute>
    );
  } else if (route === ROUTES.PANEL) {
    page = (
      <PrivateRoute
        isAuthenticated={isAuthenticated}
        fallback={<RouteGuardMessage onNavigate={navigate} />}
      >
        <PreRegistrationPanel onLogout={logout} user="Admin" />
      </PrivateRoute>
    );
  } else {
    page = (
      <div className="card route-message">
        <p>Página não encontrada.</p>
        <button onClick={() => navigate(ROUTES.LOGIN)}>Ir para o login</button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header>
        <h1>App Fênix · Onboarding Seguro</h1>
      </header>
      <main>{page}</main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
