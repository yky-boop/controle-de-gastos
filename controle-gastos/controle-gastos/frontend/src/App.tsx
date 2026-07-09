import { useCallback, useEffect, useState } from 'react';
import { api } from './api/api';
import type { Pessoa } from './types/types';
import { PessoasTab } from './components/PessoasTab';
import { TransacoesTab } from './components/TransacoesTab';
import { TotaisTab } from './components/TotaisTab';
import './App.css';

type Aba = 'pessoas' | 'transacoes' | 'totais';

/**
 * Componente raiz: mantém a lista de pessoas (compartilhada entre as abas de
 * Transações e Totais) e um "reloadToken" que força a aba de Totais a buscar
 * dados atualizados sempre que algo muda em Pessoas ou Transações.
 */
export default function App() {
  const [aba, setAba] = useState<Aba>('pessoas');
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [reloadToken, setReloadToken] = useState(0);

  const carregarPessoas = useCallback(async () => {
    try {
      const dados = await api.listarPessoas();
      setPessoas(dados);
    } catch {
      // Erros de carregamento aqui são tratados/exibidos dentro de cada aba;
      // este carregamento "de apoio" só alimenta o seletor de pessoas do formulário de transações.
    }
  }, []);

  useEffect(() => {
    carregarPessoas();
  }, [carregarPessoas]);

  function handleMudancaGeral() {
    carregarPessoas();
    setReloadToken((token) => token + 1);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Controle de Gastos Residenciais</h1>
        <p>Cadastre pessoas, lance receitas e despesas, e acompanhe o saldo da casa.</p>
      </header>

      <nav className="abas">
        <button
          className={aba === 'pessoas' ? 'aba aba--ativa' : 'aba'}
          onClick={() => setAba('pessoas')}
        >
          Pessoas
        </button>
        <button
          className={aba === 'transacoes' ? 'aba aba--ativa' : 'aba'}
          onClick={() => setAba('transacoes')}
        >
          Transações
        </button>
        <button
          className={aba === 'totais' ? 'aba aba--ativa' : 'aba'}
          onClick={() => setAba('totais')}
        >
          Totais
        </button>
      </nav>

      <main>
        {aba === 'pessoas' && <PessoasTab onPessoasAlteradas={handleMudancaGeral} />}
        {aba === 'transacoes' && (
          <TransacoesTab pessoas={pessoas} onTransacaoCriada={handleMudancaGeral} />
        )}
        {aba === 'totais' && <TotaisTab reloadToken={reloadToken} />}
      </main>
    </div>
  );
}
