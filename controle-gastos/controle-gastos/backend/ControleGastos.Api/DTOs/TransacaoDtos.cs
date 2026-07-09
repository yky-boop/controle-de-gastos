using ControleGastos.Api.Models;

namespace ControleGastos.Api.DTOs;

/// <summary>Corpo esperado no POST /api/transacoes.</summary>
public record CriarTransacaoRequest(string Descricao, decimal Valor, TipoTransacao Tipo, Guid PessoaId);

/// <summary>
/// Formato retornado pela API. Inclui o nome da pessoa (PessoaNome) já resolvido
/// via JOIN para facilitar a exibição direta no front-end, sem uma segunda chamada.
/// </summary>
public record TransacaoResponse(
    Guid Id,
    string Descricao,
    decimal Valor,
    TipoTransacao Tipo,
    Guid PessoaId,
    string PessoaNome,
    DateTime DataCriacao);
