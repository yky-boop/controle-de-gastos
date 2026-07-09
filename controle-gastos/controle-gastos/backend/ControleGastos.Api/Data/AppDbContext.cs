using ControleGastos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Data;

/// <summary>
/// Contexto do Entity Framework Core responsável pelo acesso ao banco SQLite
/// (arquivo controlegastos.db), garantindo a persistência dos dados entre execuções.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Transacao> Transacoes => Set<Transacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Pessoa>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Nome).IsRequired().HasMaxLength(150);
            entity.Property(p => p.Idade).IsRequired();
        });

        modelBuilder.Entity<Transacao>(entity =>
        {
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Descricao).IsRequired().HasMaxLength(250);
            entity.Property(t => t.Valor).HasColumnType("decimal(18,2)").IsRequired();
            entity.Property(t => t.Tipo).IsRequired();

            // Relacionamento 1:N entre Pessoa e Transacao.
            // DeleteBehavior.Cascade implementa o requisito: "ao deletar uma pessoa,
            // todas as transações dessa pessoa deverão ser apagadas".
            entity.HasOne(t => t.Pessoa)
                  .WithMany(p => p.Transacoes)
                  .HasForeignKey(t => t.PessoaId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
