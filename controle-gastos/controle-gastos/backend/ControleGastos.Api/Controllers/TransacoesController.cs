using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de transações: criação e listagem.
/// A especificação pede explicitamente apenas essas duas operações
/// (sem edição ou deleção de transação individual).
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class TransacoesController : ControllerBase
{
    private readonly AppDbContext _db;

    public TransacoesController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// GET /api/transacoes — lista todas as transações, das mais recentes para as mais antigas.
    /// Aceita opcionalmente ?pessoaId=... para filtrar as transações de uma única pessoa.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransacaoResponse>>> Listar([FromQuery] Guid? pessoaId)
    {
        var query = _db.Transacoes.AsNoTracking().Include(t => t.Pessoa).AsQueryable();

        if (pessoaId.HasValue)
            query = query.Where(t => t.PessoaId == pessoaId.Value);

        var transacoes = await query
            .OrderByDescending(t => t.DataCriacao)
            .Select(t => new TransacaoResponse(
                t.Id, t.Descricao, t.Valor, t.Tipo, t.PessoaId, t.Pessoa!.Nome, t.DataCriacao))
            .ToListAsync();

        return Ok(transacoes);
    }

    /// <summary>
    /// POST /api/transacoes — cadastra uma nova transação (receita ou despesa).
    /// Regras de negócio aplicadas nesta ordem:
    ///  1. Descrição e valor precisam ser válidos.
    ///  2. A pessoa informada (PessoaId) precisa existir no cadastro de pessoas.
    ///  3. Se a pessoa for menor de idade (menor de 18 anos), o tipo da transação
    ///     precisa obrigatoriamente ser Despesa — receitas são bloqueadas para menores.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<TransacaoResponse>> Criar([FromBody] CriarTransacaoRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Descricao))
            return BadRequest("A descrição é obrigatória.");

        if (request.Valor <= 0)
            return BadRequest("O valor da transação deve ser maior que zero.");

        var pessoa = await _db.Pessoas.FirstOrDefaultAsync(p => p.Id == request.PessoaId);
        if (pessoa is null)
            return BadRequest($"Pessoa {request.PessoaId} não encontrada. Cadastre a pessoa antes de lançar a transação.");

        // Regra de negócio central do domínio: menores de idade só podem ter despesas.
        if (pessoa.MenorDeIdade && request.Tipo == TipoTransacao.Receita)
            return BadRequest("Pessoas menores de idade (menores de 18 anos) não podem ter receitas cadastradas, apenas despesas.");

        var transacao = new Transacao
        {
            Descricao = request.Descricao.Trim(),
            Valor = request.Valor,
            Tipo = request.Tipo,
            PessoaId = pessoa.Id
        };

        _db.Transacoes.Add(transacao);
        await _db.SaveChangesAsync();

        var response = new TransacaoResponse(
            transacao.Id, transacao.Descricao, transacao.Valor, transacao.Tipo,
            transacao.PessoaId, pessoa.Nome, transacao.DataCriacao);

        return CreatedAtAction(nameof(Listar), new { id = transacao.Id }, response);
    }
}
