namespace ControleGastos.Api.DTOs;

/// <summary>Corpo esperado no POST /api/pessoas.</summary>
public record CriarPessoaRequest(string Nome, int Idade);

/// <summary>
/// Formato retornado pela API. Usar um DTO (em vez de expor a entidade Pessoa
/// diretamente) evita problemas de referência cíclica com a lista de Transações
/// e mantém o contrato da API estável independente do modelo interno.
/// </summary>
public record PessoaResponse(Guid Id, string Nome, int Idade, bool MenorDeIdade);
