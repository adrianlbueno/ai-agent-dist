export type RadioStation = { name: string; url_resolved: string };

const RADIO_API = "https://de1.api.radio-browser.info/json/stations/search?countrycode=EC&hidebroken=true&limit=40&order=clickcount&reverse=true";

export async function fetchRadioStations(signal?: AbortSignal): Promise<RadioStation[]> {
  const response = await fetch(RADIO_API, { signal });
  if (!response.ok) throw new Error(`Radio service returned ${response.status}.`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid radio station response.");
  return data.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const station = item as Record<string, unknown>;
    if (typeof station.name !== "string" || typeof station.url_resolved !== "string") return [];
    try {
      const url = new URL(station.url_resolved);
      if (url.protocol !== "https:" && url.protocol !== "http:") return [];
      return [{ name: station.name, url_resolved: url.href }];
    } catch { return []; }
  });
}
