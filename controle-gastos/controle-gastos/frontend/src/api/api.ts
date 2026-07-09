import type {
  NovaPessoa,
  NovaTransacao,
  Pessoa,
  Transacao,
  TotaisResponse,
} from '../types/types';

// URL base da API .NET. Pode ser configurada via variável de ambiente VITE_API_URL
// (ver .env.example); por padrão aponta para o back-end rodando localmente.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5199/api';

/**
 * Wrapper simples em torno de fetch: monta a URL, envia/recebe JSON e transforma
 * respostas de erro (4xx/5xx) em exceções com a mensagem vinda do back-end.
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const mensagem = await response.text();
    throw new Error(mensagem || `Erro na requisição (status ${response.status})`);
  }

  if (response.status === 204) {
    // Sem conteúdo (ex: DELETE bem-sucedido)
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  // ---- Pessoas ----
  listarPessoas: () => request<Pessoa[]>('/pessoas'),
  criarPessoa: (dados: NovaPessoa) =>
    request<Pessoa>('/pessoas', { method: 'POST', body: JSON.stringify(dados) }),
  deletarPessoa: (id: string) =>
    request<void>(`/pessoas/${id}`, { method: 'DELETE' }),

  // ---- Transações ----
  listarTransacoes: () => request<Transacao[]>('/transacoes'),
  criarTransacao: (dados: NovaTransacao) =>
    request<Transacao>('/transacoes', { method: 'POST', body: JSON.stringify(dados) }),

  // ---- Totais ----
  consultarTotais: () => request<TotaisResponse>('/totais'),
};
