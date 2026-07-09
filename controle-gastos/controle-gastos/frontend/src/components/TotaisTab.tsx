import { useEffect, useState } from 'react';
import { api } from '../api/api';
import type { TotaisResponse } from '../types/types';

// "reloadToken" muda sempre que uma pessoa/transação é criada ou removida,
// forçando esta aba a buscar os totais atualizados na API.
interface Props {
  reloadToken: number;
}

const formatoMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function classeSaldo(saldo: number): string {
  if (saldo > 0) return 'saldo saldo--positivo';
  if (saldo < 0) return 'saldo saldo--negativo';
  return 'saldo';
}

/**
 * Aba de "Consulta de totais": lista, para cada pessoa, o total de receitas,
 * despesas e o saldo; e ao final exibe o total geral de toda a residência.
 * Toda a soma é feita no back-end (endpoint GET /api/totais) — este componente
 * apenas exibe o resultado.
 */
export function TotaisTab({ reloadToken }: Props) {
  const [totais, setTotais] = useState<TotaisResponse | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const dados = await api.consultarTotais();
        setTotais(dados);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Erro ao carregar totais.');
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [reloadToken]);

  return (
    <section className="painel">
      <h2>Consulta de totais</h2>

      {erro && <p className="mensagem-erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      {totais && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Receitas</th>
                <th>Despesas</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {totais.pessoas.length === 0 && (
                <tr>
                  <td colSpan={4} className="tabela-vazia">
                    Nenhuma pessoa cadastrada ainda.
                  </td>
                </tr>
              )}
              {totais.pessoas.map((p) => (
                <tr key={p.pessoaId}>
                  <td>{p.nome}</td>
                  <td>{formatoMoeda.format(p.totalReceitas)}</td>
                  <td>{formatoMoeda.format(p.totalDespesas)}</td>
                  <td className={classeSaldo(p.saldo)}>{formatoMoeda.format(p.saldo)}</td>
                </tr>
              ))}
            </tbody>
            {totais.pessoas.length > 0 && (
              <tfoot>
                <tr className="linha-total-geral">
                  <td>Total geral</td>
                  <td>{formatoMoeda.format(totais.totalGeralReceitas)}</td>
                  <td>{formatoMoeda.format(totais.totalGeralDespesas)}</td>
                  <td className={classeSaldo(totais.saldoGeral)}>
                    {formatoMoeda.format(totais.saldoGeral)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </>
      )}
    </section>
  );
}
