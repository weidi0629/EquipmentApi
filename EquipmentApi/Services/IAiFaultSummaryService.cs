namespace EquipmentApi.Services;

public interface IAiFaultSummaryService
{
    Task<string> SummarizeFaultsAsync(string equipmentName, IEnumerable<string> errorLogs, CancellationToken cancellationToken = default);
}