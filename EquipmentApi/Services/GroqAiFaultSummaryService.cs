using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace EquipmentApi.Services;

public class GroqAiFaultSummaryService : IAiFaultSummaryService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;

    public GroqAiFaultSummaryService(HttpClient http, IConfiguration config)
    {
        _http = http;
        _config = config;
    }

    public async Task<string> SummarizeFaultsAsync(string equipmentName, IEnumerable<string> errorLogs, CancellationToken cancellationToken = default)
    {
        var logList = errorLogs.ToList();
        if (logList.Count == 0)
        {
            return "最近没有错误日志。";
        }

        var apiKey = _config["GROQ_API_KEY"];
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            return "未配置 GROQ_API_KEY。";
        }

        var logsText = string.Join("\n", logList.Select((log, i) => $"{i + 1}. {log}"));
        var prompt = $"设备 {equipmentName} 最近出现以下错误日志：\n{logsText}\n请用中文简要总结最可能的故障原因，并给出 2-3 条排查建议。";

        var request = new
        {
            model = "openai/gpt-oss-120b",
            messages = new[]
            {
                new { role = "system", content = "你是一名设备维护工程师助手。回答要简短，只给故障总结和排查建议。" },
                new { role = "user", content = prompt }
            }
        };

        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions");
        httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        httpRequest.Content = new StringContent(JsonSerializer.Serialize(request), Encoding.UTF8, "application/json");

        using var response = await _http.SendAsync(httpRequest, cancellationToken);
        response.EnsureSuccessStatusCode();

        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken));
        var content = doc.RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString();

        return string.IsNullOrWhiteSpace(content) ? "模型没有返回内容。" : content.Trim();
    }
}