using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoint de consulta de totais: para cada pessoa cadastrada, calcula o total de
/// receitas, o total de despesas e o saldo (receitas - despesas); ao final, soma
/// tudo em um total geral da residência.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TotaisController : ControllerBase
{
    private readonly AppDbContext _db;

    public TotaisController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>GET /api/totais</summary>
    [HttpGet]
    public async Task<ActionResult<TotaisResponse>> Consultar()
    {
        // Carrega pessoas junto com suas transações para calcular os totais em memória.
        var pessoas = await _db.Pessoas
            .AsNoTracking()
            .Include(p => p.Transacoes)
            .OrderBy(p => p.Nome)
            .ToListAsync();

        var totaisPorPessoa = pessoas
            .Select(p =>
            {
                var totalReceitas = p.Transacoes
                    .Where(t => t.Tipo == TipoTransacao.Receita)
                    .Sum(t => t.Valor);

                var totalDespesas = p.Transacoes
                    .Where(t => t.Tipo == TipoTransacao.Despesa)
                    .Sum(t => t.Valor);

                return new TotalPorPessoa(
                    p.Id, p.Nome, p.Idade, totalReceitas, totalDespesas, totalReceitas - totalDespesas);
            })
            .ToList();

        // Total geral: soma dos totais individuais de todas as pessoas.
        var totalGeralReceitas = totaisPorPessoa.Sum(t => t.TotalReceitas);
        var totalGeralDespesas = totaisPorPessoa.Sum(t => t.TotalDespesas);
        var saldoGeral = totalGeralReceitas - totalGeralDespesas;

        return Ok(new TotaisResponse(totaisPorPessoa, totalGeralReceitas, totalGeralDespesas, saldoGeral));
    }
}
