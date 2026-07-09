namespace ControleGastos.Api.Models;

/// <summary>
/// Representa um lançamento financeiro (receita ou despesa) de uma pessoa.
/// </summary>
public class Transacao
{
    /// <summary>Identificador único gerado automaticamente (GUID).</summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Descricao { get; set; } = string.Empty;

    public decimal Valor { get; set; }

    public TipoTransacao Tipo { get; set; }

    /// <summary>Chave estrangeira: precisa existir no cadastro de pessoas.</summary>
    public Guid PessoaId { get; set; }

    public Pessoa? Pessoa { get; set; }

    /// <summary>Data/hora (UTC) em que a transação foi criada, usada para ordenação.</summary>
    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
}
