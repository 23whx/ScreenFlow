export async function detectCountryCode(): Promise<string | null> {
  try {
    const res = await fetch('https://ipapi.co/json');
    if (!res.ok) return null;
    const json = (await res.json()) as { country_code?: string };
    return json.country_code ?? null;
  } catch {
    return null;
  }
}


