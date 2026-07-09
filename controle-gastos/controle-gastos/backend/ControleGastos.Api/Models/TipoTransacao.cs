namespace ControleGastos.Api.Models;

/// <summary>
/// Tipo de uma transação financeira.
/// Serializado como texto ("Despesa" / "Receita") no JSON da API
/// (ver configuração do JsonStringEnumConverter em Program.cs).
/// </summary>
public enum TipoTransacao
{
    Despesa = 0,
    Receita = 1
}
