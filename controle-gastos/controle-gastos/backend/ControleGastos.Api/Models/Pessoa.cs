namespace ControleGastos.Api.Models;

/// <summary>
/// Representa uma pessoa do domínio residencial.
/// Cada pessoa pode ter várias transações associadas (1:N).
/// </summary>
public class Pessoa
{
    /// <summary>Identificador único gerado automaticamente (GUID).</summary>
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Nome { get; set; } = string.Empty;

    public int Idade { get; set; }

    /// <summary>
    /// Propriedade calculada (não mapeada como coluna própria, apenas exposta na API):
    /// indica se a pessoa é menor de idade (menor de 18 anos).
    /// Usada para aplicar a regra de negócio que restringe o cadastro de receitas.
    /// </summary>
    public bool MenorDeIdade => Idade < 18;

    /// <summary>
    /// Transações vinculadas a esta pessoa. Configurado no AppDbContext com
    /// DeleteBehavior.Cascade: ao deletar a pessoa, todas as suas transações
    /// são automaticamente removidas do banco.
    /// </summary>
    public List<Transacao> Transacoes { get; set; } = new();
}
