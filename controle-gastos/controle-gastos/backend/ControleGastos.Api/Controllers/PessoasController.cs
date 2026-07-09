using ControleGastos.Api.Data;
using ControleGastos.Api.DTOs;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

/// <summary>
/// Endpoints de gerenciamento de pessoas: criação, listagem e deleção
/// (a especificação não pede edição de pessoa, então não foi implementada).
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PessoasController : ControllerBase
{
    private readonly AppDbContext _db;

    public PessoasController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>GET /api/pessoas — lista todas as pessoas cadastradas, ordenadas por nome.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PessoaResponse>>> Listar()
    {
        var pessoas = await _db.Pessoas
            .AsNoTracking()
            .OrderBy(p => p.Nome)
            .Select(p => new PessoaResponse(p.Id, p.Nome, p.Idade, p.Idade < 18))
            .ToListAsync();

        return Ok(pessoas);
    }

    /// <summary>GET /api/pessoas/{id} — busca uma pessoa específica pelo id.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<PessoaResponse>> ObterPorId(Guid id)
    {
        var pessoa = await _db.Pessoas.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (pessoa is null)
            return NotFound($"Pessoa {id} não encontrada.");

        return Ok(new PessoaResponse(pessoa.Id, pessoa.Nome, pessoa.Idade, pessoa.MenorDeIdade));
    }

    /// <summary>
    /// POST /api/pessoas — cadastra uma nova pessoa.
    /// O identificador (Guid) é gerado automaticamente pelo modelo, não é informado pelo cliente.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<PessoaResponse>> Criar([FromBody] CriarPessoaRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Nome))
            return BadRequest("O nome é obrigatório.");

        if (request.Idade < 0 || request.Idade > 130)
            return BadRequest("Informe uma idade válida.");

        var pessoa = new Pessoa
        {
            Nome = request.Nome.Trim(),
            Idade = request.Idade
        };

        _db.Pessoas.Add(pessoa);
        await _db.SaveChangesAsync();

        var response = new PessoaResponse(pessoa.Id, pessoa.Nome, pessoa.Idade, pessoa.MenorDeIdade);
        return CreatedAtAction(nameof(ObterPorId), new { id = pessoa.Id }, response);
    }

    /// <summary>
    /// DELETE /api/pessoas/{id} — remove a pessoa do cadastro.
    /// Por causa do OnDelete(DeleteBehavior.Cascade) configurado no AppDbContext,
    /// todas as transações vinculadas a essa pessoa são removidas automaticamente
    /// pelo próprio banco de dados junto com o registro da pessoa.
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Deletar(Guid id)
    {
        var pessoa = await _db.Pessoas.FindAsync(id);
        if (pessoa is null)
            return NotFound($"Pessoa {id} não encontrada.");

        _db.Pessoas.Remove(pessoa);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
