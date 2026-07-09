import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/api';
import type { Pessoa, Transacao, TipoTransacao } from '../types/types';

interface Props {
  pessoas: Pessoa[];
  // Notifica o App para recarregar os totais depois de criar uma transação.
  onTransacaoCriada: () => void;
}

const formatoMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/**
 * Aba de "Cadastro de transações": formulário de criação + listagem.
 * Conforme a especificação, não há edição nem exclusão de transações aqui.
 *
 * O formulário reage à pessoa selecionada: se ela for menor de idade, a opção
 * "Receita" é desabilitada no próprio front-end (uma validação de UX), mas a
 * regra de negócio real e definitiva é sempre aplicada no back-end.
 */
export function TransacoesTab({ pessoas, onTransacaoCriada }: Props) {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<TipoTransacao>('Despesa');
  const [pessoaId, setPessoaId] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const pessoaSelecionada = pessoas.find((p) => p.id === pessoaId);

  async function carregarTransacoes() {
    setCarregando(true);
    try {
      const dados = await api.listarTransacoes();
      setTransacoes(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar transações.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarTransacoes();
  }, []);

  // Se a pessoa selecionada for menor de idade e o tipo atual for Receita,
  // força de volta para Despesa automaticamente (evita erro previsível do back-end).
  useEffect(() => {
    if (pessoaSelecionada?.menorDeIdade && tipo === 'Receita') {
      setTipo('Despesa');
    }
  }, [pessoaSelecionada, tipo]);

  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    const valorNumero = Number(valor);
    if (!descricao.trim() || Number.isNaN(valorNumero) || valorNumero <= 0 || !pessoaId) {
      setErro('Preencha descrição, valor (maior que zero) e selecione uma pessoa.');
      return;
    }

    try {
      await api.criarTransacao({
        descricao: descricao.trim(),
        valor: valorNumero,
        tipo,
        pessoaId,
      });
      setDescricao('');
      setValor('');
      await carregarTransacoes();
      onTransacaoCriada();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao criar transação.');
    }
  }

  return (
    <section className="painel">
      <h2>Cadastro de transações</h2>

      {pessoas.length === 0 && (
        <p className="mensagem-aviso">
          Cadastre ao menos uma pessoa na aba "Pessoas" antes de lançar transações.
        </p>
      )}

      <form className="formulario" onSubmit={handleCriar}>
        <div className="campo">
          <label htmlFor="pessoa">Pessoa</label>
          <select
            id="pessoa"
            value={pessoaId}
            onChange={(e) => setPessoaId(e.target.value)}
          >
            <option value="">Selecione...</option>
            {pessoas.map((pessoa) => (
              <option key={pessoa.id} value={pessoa.id}>
                {pessoa.nome} {pessoa.menorDeIdade ? '(menor de idade)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="campo">
          <label htmlFor="descricao">Descrição</label>
          <input
            id="descricao"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex: Supermercado"
          />
        </div>

        <div className="campo campo--pequeno">
          <label htmlFor="valor">Valor (R$)</label>
          <input
            id="valor"
            type="number"
            min={0.01}
            step={0.01}
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="Ex: 150.00"
          />
        </div>

        <div className="campo campo--pequeno">
          <label htmlFor="tipo">Tipo</label>
          <select
            id="tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoTransacao)}
          >
            <option value="Despesa">Despesa</option>
            <option value="Receita" disabled={pessoaSelecionada?.menorDeIdade}>
              Receita
            </option>
          </select>
        </div>

        <button type="submit" disabled={pessoas.length === 0}>
          Adicionar transação
        </button>
      </form>

      {pessoaSelecionada?.menorDeIdade && (
        <p className="mensagem-aviso">
          {pessoaSelecionada.nome} é menor de idade: apenas despesas podem ser cadastradas para essa pessoa.
        </p>
      )}

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      <table className="tabela">
        <thead>
          <tr>
            <th>Data</th>
            <th>Pessoa</th>
            <th>Descrição</th>
            <th>Tipo</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>
          {transacoes.length === 0 && !carregando && (
            <tr>
              <td colSpan={5} className="tabela-vazia">
                Nenhuma transação cadastrada ainda.
              </td>
            </tr>
          )}
          {transacoes.map((t) => (
            <tr key={t.id}>
              <td>{new Date(t.dataCriacao).toLocaleString('pt-BR')}</td>
              <td>{t.pessoaNome}</td>
              <td>{t.descricao}</td>
              <td>
                <span className={`tag ${t.tipo === 'Receita' ? 'tag--ok' : 'tag--aviso'}`}>
                  {t.tipo}
                </span>
              </td>
              <td>{formatoMoeda.format(t.valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
