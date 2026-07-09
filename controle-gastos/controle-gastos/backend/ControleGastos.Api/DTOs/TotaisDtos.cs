namespace ControleGastos.Api.DTOs;

/// <summary>Totais consolidados de uma única pessoa.</summary>
public record TotalPorPessoa(
    Guid PessoaId,
    string Nome,
    int Idade,
    decimal TotalReceitas,
    decimal TotalDespesas,
    decimal Saldo);

/// <summary>
/// Resposta completa do endpoint de totais: a lista por pessoa
/// seguida do total geral de toda a residência.
/// </summary>
public record TotaisResponse(
    List<TotalPorPessoa> Pessoas,
    decimal TotalGeralReceitas,
    decimal TotalGeralDespesas,
    decimal SaldoGeral);
