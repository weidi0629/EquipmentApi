# Equipment API

An equipment management Web API built with ASP.NET Core. A learning project.

**Live demo** (Azure App Service, free tier — the first request may take about 30 seconds to wake up):

- Equipment list: https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment
- AI fault summary: https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment/1/fault-summary

## Features

- CRUD operations for equipment
- Dependency Injection (DI): `IEquipmentService` / `EquipmentService`
- DTOs: the API returns `EquipmentDto` instead of exposing entities directly
- Logging and 404 handling
- EF Core + SQLite persistence (Code First migrations); data survives restarts
- One-to-many equipment logs: paginated logs and error alerts per device
- Alert rules in a separate `AlertService`: alerts when Error logs in the last 24 hours exceed a configurable threshold (`AlertThreshold` in appsettings.json)
- xUnit tests for AlertService: 4 tests with an EF Core in-memory database, covering the 24-hour alert boundary (6 errors alert; 4 and 0 do not; a 25-hour-old error is excluded)
- Docker: multi-stage Dockerfile (SDK image to build, ASP.NET runtime image to run); EF Core migrations applied automatically on startup
- CI/CD: GitHub Actions runs build + tests + Docker build on every push
- JWT authentication: `POST /api/Auth/login` issues a signed Bearer token; `[Authorize]` protects POST, PUT and DELETE on equipment (401 without a token)
- Deployed to Azure App Service (Linux); secrets (`Jwt__Key`, `GROQ_API_KEY`) are supplied as App Service environment variables, not stored in source control
- AI fault summary: sends a device's recent Error logs to an LLM (Groq API, OpenAI-compatible chat completions) through `HttpClient`, behind `IAiFaultSummaryService`, and returns a likely cause with troubleshooting steps

## Tech Stack

- .NET 10 / ASP.NET Core
- C#
- Entity Framework Core
- SQLite
- xUnit
- Docker
- GitHub Actions
- JWT (Microsoft.AspNetCore.Authentication.JwtBearer)
- Azure App Service
- Groq LLM API

## How to Run

```bash
cd EquipmentApi
dotnet run
```

Run tests:

```bash
dotnet test tests/EquipmentApi.Tests
```

Run with Docker:

```bash
docker build -t equipment-api .
docker run -p 8080:8080 equipment-api
```

The API listens on `http://localhost:5056` with `dotnet run`, and on `http://localhost:8080` in Docker.

The AI fault-summary endpoint needs a Groq API key in an environment variable. Set it in the same terminal before `dotnet run`:

```bash
export GROQ_API_KEY=your-key-here
```

Without the key the API still runs; only the fault-summary endpoint reports that the key is not configured.

## Project Structure

```
├── EquipmentApi/          # API project
│   ├── Controllers/       # API controllers
│   ├── Data/              # AppDbContext
│   ├── Dtos/              # Data transfer objects
│   ├── Migrations/        # EF Core migrations
│   ├── Models/            # Entities
│   ├── Services/          # Business logic
│   ├── Program.cs         # Entry point
│   └── EquipmentApi.http  # Test requests
├── tests/                 # xUnit tests (AlertServiceTests)
├── .github/workflows/     # CI workflow (ci.yml)
├── Dockerfile             # Multi-stage Docker build
└── .dockerignore
```

## Endpoints

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | /api/Equipment | Get all equipment |
| GET | /api/Equipment/{id} | Get one equipment item; returns 404 if not found |
| POST | /api/Equipment | Create equipment; returns 201 on success (requires Bearer token) |
| PUT | /api/Equipment/{id} | Update equipment; returns 404 if not found (requires Bearer token) |
| DELETE | /api/Equipment/{id} | Delete equipment; returns 204 on success (requires Bearer token) |
| GET | /api/Equipment/{id}/logs | Get logs for one device, newest first, paginated |
| GET | /api/Equipment/{id}/alerts | Error count and alert status for one device in the last 24 hours |
| POST | /api/Equipment/{id}/logs | Add a log to one device; returns 201 on success |
| GET | /api/Equipment/{id}/fault-summary | AI-generated fault summary and troubleshooting steps from the device's recent Error logs |
| POST | /api/Auth/login | Log in; returns a JWT Bearer token |

## SQL Notes

1. JOIN — which device does each log belong to

```sql
SELECT e.Name, l.Message, l.CreatedAt
FROM Equipment e
JOIN LogEntries l ON l.EquipmentId = e.Id
WHERE l.Level = 'Error';
```

Result: 2 rows — "Motor overheating" and "Temperature high", both on the same device.
Matches GET /api/Equipment/1/logs.

EF equivalent: `_context.Equipment.Include(e => e.Logs)`, or query LogEntries and read `l.Equipment.Name` — EF generates the JOIN for you.

2. GROUP BY — error count per device

```sql
SELECT EquipmentId, COUNT(*) AS ErrorCount
FROM LogEntries
WHERE Level = 'Error'
GROUP BY EquipmentId;
```

Result: EquipmentId 1 → ErrorCount 2.
Matches GET /api/Equipment/1/alerts (errorCount: 2).

EF equivalent:

```csharp
_context.LogEntries
    .Where(l => l.Level == "Error")
    .GroupBy(l => l.EquipmentId)
    .Select(g => new { EquipmentId = g.Key, ErrorCount = g.Count() });
```

3. Index — make the logs query faster

```sql
CREATE INDEX IX_LogEntry_Equipment_Timestamp ON LogEntries (EquipmentId, CreatedAt);
```

EXPLAIN QUERY PLAN before creating the index:

```
SEARCH LogEntries USING INDEX IX_LogEntries_EquipmentId (EquipmentId=?)
USE TEMP B-TREE FOR ORDER BY
```

After:

```
SEARCH LogEntries USING INDEX IX_LogEntry_Equipment_Timestamp (EquipmentId=?)
```

The foreign key column already had an auto-created index (EF Core creates indexes for foreign keys), so the lookup was already indexed. The composite index also covers ORDER BY CreatedAt DESC, so the temporary sort (TEMP B-TREE) is gone.

Note: this index was created directly in the local equipment.db for learning. To keep it in code, add HasIndex in OnModelCreating and generate a migration.

LINQ to SQL cheat sheet

| LINQ | SQL |
| ---- | --- |
| `.Where(...)` | WHERE |
| `.OrderByDescending(...)` | ORDER BY ... DESC |
| `.Skip(n).Take(m)` | LIMIT m OFFSET n |
| `.Include(e => e.Logs)` | JOIN |
| `.GroupBy(...) + .Count()` | GROUP BY + COUNT(*) |
