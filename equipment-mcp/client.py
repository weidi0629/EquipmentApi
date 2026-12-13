import asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def main():
    params = StdioServerParameters(command="python", args=["server.py"])
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            tools = await session.list_tools()
            for t in tools.tools:
                print("tool:", t.name, "-", t.description)

            result = await session.call_tool("list_equipment", {})
            print("equipment:", result.content[0].text)

            result = await session.call_tool("get_error_logs", {"equipment_id": 1})
            print("logs:", result.content[0].text)

            result = await session.call_tool("get_error_logs", {"equipment_id": 999})
            print("missing:", result.content[0].text)

asyncio.run(main())