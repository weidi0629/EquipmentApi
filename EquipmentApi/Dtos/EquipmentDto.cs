namespace EquipmentApi.Dtos;

public record EquipmentDto(
    int Id,
    string Name,
    string? Status
);

public record EquipmentStatDto(
    int Id,
    string Name,
    int LogCount
);