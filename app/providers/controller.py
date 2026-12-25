from app.providers.service import sync_providers


async def sync_providers_data() -> dict[str, str]:
    await sync_providers()

    return {"status": "ok"}
