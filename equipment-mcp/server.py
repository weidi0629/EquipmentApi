from mcp.server.mcpserver import MCPServer

mcp = MCPServer("equipment")


@mcp.tool()
def get_equipment_status(name: str) -> str:
    """Get the current status of a piece of equipment by its name."""
    fake_data = {"Line7-Drill": "Error", "Line1-Press": "Running"}
    return fake_data.get(name, "Unknown equipment")


if __name__ == "__main__":
    mcp.run()

    