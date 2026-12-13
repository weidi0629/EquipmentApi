import httpx
from mcp.server.mcpserver import MCPServer

API_BASE = "https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net"

mcp = MCPServer("equipment")


@mcp.tool()
def list_equipment() -> str:
    """List all equipment with id, name and current status."""
    response = httpx.get(API_BASE + "/api/Equipment", timeout=60)
    items = response.json()
    lines = [f"{e['id']}: {e['name']} ({e['status']})" for e in items]
    return "\n".join(lines)


@mcp.tool()
def get_error_logs(equipment_id: int) -> str:
    """Get the recent error logs for one piece of equipment by its id."""
    response = httpx.get(f"{API_BASE}/api/Equipment/{equipment_id}/logs", timeout=60)
    if response.status_code == 404:
        return f"No equipment with id {equipment_id}."

    logs = response.json()
    errors = [log for log in logs if log["level"] == "Error"]
    if not errors:
        return "No error logs."
    lines = [f"{log['createdAt']}: {log['message']}" for log in errors]
    return "\n".join(lines)


if __name__ == "__main__":
    mcp.run()