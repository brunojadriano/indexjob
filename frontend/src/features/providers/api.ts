export async function syncProviders(): Promise<void> {
  const response = await fetch("/api/providers/sync", { method: "POST" });

  if (!response.ok) {
    throw new Error(`Failed to sync providers: ${response.status}`);
  }
}
