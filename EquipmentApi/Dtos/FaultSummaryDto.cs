namespace EquipmentApi.Dtos;

public class FaultSummaryDto
{
    public int EquipmentId { get; set; }
    public string EquipmentName { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
}