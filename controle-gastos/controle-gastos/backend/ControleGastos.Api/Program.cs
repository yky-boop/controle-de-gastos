using System.Text.Json.Serialization;
using ControleGastos.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Controllers + serialização de enum como texto (ex: "Despesa"/"Receita" em vez de 0/1),
// deixando a API mais legível para quem consome (o front-end React).
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Persistência: EF Core + SQLite. O arquivo controlegastos.db é criado na pasta
// de execução do projeto e mantém os dados entre reinicializações da aplicação.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection")
        ?? "Data Source=controlegastos.db"));

// CORS liberado para os servidores de desenvolvimento do front-end (Vite/CRA).
const string FrontendPolicy = "FrontendPolicy";
builder.Services.AddCors(options =>
{
    options.AddPolicy(FrontendPolicy, policy =>
        policy
            .WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

// Garante que o banco de dados e as tabelas existam antes de aceitar requisições.
// Como o projeto não usa migrations (para manter a configuração simples), EnsureCreated()
// cria o schema a partir do modelo do AppDbContext na primeira execução.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(FrontendPolicy);
app.MapControllers();

app.Run();
