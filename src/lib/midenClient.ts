let _client: any | null = null;

export async function getMidenClient(): Promise<any> {
  if (!_client) {
    const { MidenClient } = await import("@miden-sdk/miden-sdk");
    _client = await MidenClient.createTestnet();
    console.log("✅ MidenClient ready");
  }
  return _client;
}

export async function getSDK(): Promise<any> {
  return import("@miden-sdk/miden-sdk");
}

export function resetClient(): void {
  try { _client?.terminate(); } catch {}
  _client = null;
}