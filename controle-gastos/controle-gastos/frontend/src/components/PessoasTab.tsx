import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/api';
import type { Pessoa } from '../types/types';

interface Props {
  // Notifica o App quando a lista de pessoas muda (criação/deleção), para que
  // outras abas (Transações, Totais) possam recarregar seus próprios dados.
  onPessoasAlteradas: () => void;
}

/**
 * Aba de "Cadastro de pessoas": formulário de criação + tabela com listagem e
 * botão de exclusão. Toda a busca de dados é feita chamando a API .NET.
 */
export function PessoasTab({ onPessoasAlteradas }: Props) {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregarPessoas() {
    setCarregando(true);
    try {
      const dados = await api.listarPessoas();
      setPessoas(dados);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar pessoas.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPessoas();
  }, []);

  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    const idadeNumero = Number(idade);
    if (!nome.trim() || Number.isNaN(idadeNumero)) {
      setErro('Preencha nome e idade corretamente.');
      return;
    }

    try {
      await api.criarPessoa({ nome: nome.trim(), idade: idadeNumero });
      setNome('');
      setIdade('');
      await carregarPessoas();
      onPessoasAlteradas();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao criar pessoa.');
    }
  }

  async function handleDeletar(id: string, nomePessoa: string) {
    const confirmado = window.confirm(
      `Remover "${nomePessoa}"? Todas as transações dessa pessoa também serão apagadas.`,
    );
    if (!confirmado) return;

    setErro(null);
    try {
      await api.deletarPessoa(id);
      await carregarPessoas();
      onPessoasAlteradas();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao remover pessoa.');
    }
  }

  return (
    <section className="painel">
      <h2>Cadastro de pessoas</h2>

      <form className="formulario" onSubmit={handleCriar}>
        <div className="campo">
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Maria Silva"
          />
        </div>
        <div className="campo campo--pequeno">
          <label htmlFor="idade">Idade</label>
          <input
            id="idade"
            type="number"
            min={0}
            value={idade}
            onChange={(e) => setIdade(e.target.value)}
            placeholder="Ex: 32"
          />
        </div>
        <button type="submit">Adicionar pessoa</button>
      </form>

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      <table className="tabela">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Idade</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {pessoas.length === 0 && !carregando && (
            <tr>
              <td colSpan={4} className="tabela-vazia">
                Nenhuma pessoa cadastrada ainda.
              </td>
            </tr>
          )}
          {pessoas.map((pessoa) => (
            <tr key={pessoa.id}>
              <td>{pessoa.nome}</td>
              <td>{pessoa.idade}</td>
              <td>
                {pessoa.menorDeIdade ? (
                  <span className="tag tag--aviso">Menor de idade</span>
                ) : (
                  <span className="tag tag--ok">Maior de idade</span>
                )}
              </td>
              <td>
                <button
                  className="botao-secundario"
                  onClick={() => handleDeletar(pessoa.id, pessoa.nome)}
                >
                  Remover
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
