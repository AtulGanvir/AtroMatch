import type { DateIdea, KootaRow, MoonMood, StoryCard } from "../../../packages/contracts/src";

export interface ChartResult {
  needsFollowup?: boolean;
  question?: string;
  options?: string[];
  moonLon: number;
  marsLon: number;
  lagnaLon: number | null;
  manglikStatus: "none" | "partial" | "full" | "cancelled";
  manglikEstimated: boolean;
  nakshatraIndex: number;
  pada: number;
  rashiIndex: number;
  nakshatra: string;
  rashi: string;
  vibeTag: string;
  vibeBlurb: string;
  approximate: boolean;
  timePrecision: string;
}

export interface CompatReport {
  total: number;
  max: number;
  cosmic: number;
  headline: string;
  watchout: string | null;
  kootas: KootaRow[];
  cancellations: string[];
  you: { vibeTag: string; nakshatra: string; rashi: string };
  them: { vibeTag: string; nakshatra: string; rashi: string };
  nadiDosha: boolean;
  manglikMismatch: boolean;
  manglikLine: string;
  topKoota: string;
  story: { cards: StoryCard[] };
  dateIdeas: { ideas: DateIdea[] };
}

export interface KootaEntry {
  b: number;
  g: number;
  adjusted: number;
  raw: number;
  cosmic: number;
  nadi: number;
  headline: string;
}

export class KootaIndex {
  private readonly rows = new Map<string, KootaEntry>();

  constructor(private readonly astro: AstroClient) {}

  get loaded(): boolean {
    return this.rows.size === 108 * 108;
  }

  async load(): Promise<void> {
    if (this.loaded) return;
    const payload = await this.astro.kootaTable();
    for (const row of payload.rows) this.rows.set(`${row.b}:${row.g}`, row);
  }

  score(aPada: number, bPada: number, aRole: string, bRole: string): { total: number; cosmic: number; nadiDosha: boolean; headline: string } | null {
    const directed = (bride: number, groom: number) => this.rows.get(`${bride}:${groom}`);
    if (aRole === "bride" && bRole === "groom") {
      const row = directed(aPada, bPada);
      return row ? { total: row.adjusted, cosmic: row.cosmic, nadiDosha: row.nadi === 0, headline: row.headline } : null;
    }
    if (aRole === "groom" && bRole === "bride") {
      const row = directed(bPada, aPada);
      return row ? { total: row.adjusted, cosmic: row.cosmic, nadiDosha: row.nadi === 0, headline: row.headline } : null;
    }
    const forward = directed(aPada, bPada);
    const backward = directed(bPada, aPada);
    if (!forward || !backward) return null;
    const total = Math.round(((forward.adjusted + backward.adjusted) / 2) * 100) / 100;
    const nadi = (forward.nadi + backward.nadi) / 2;
    const span = (value: number) => {
      const anchors: Array<[number, number]> = [[0, 35], [18, 60], [25, 78], [32, 92], [36, 99]];
      if (value <= 0) return 35;
      if (value >= 36) return 99;
      for (let index = 1; index < anchors.length; index += 1) {
        const [leftG, leftC] = anchors[index - 1];
        const [rightG, rightC] = anchors[index];
        if (value <= rightG) return Math.round(leftC + ((value - leftG) / (rightG - leftG)) * (rightC - leftC));
      }
      return 99;
    };
    return { total, cosmic: span(total), nadiDosha: nadi === 0, headline: forward.headline };
  }
}

export interface BatchRow {
  id: string;
  total: number;
  cosmic: number;
  headline: string;
  nadiDosha: boolean;
  manglikMismatch: boolean;
  topKoota: string;
}

interface Person {
  moonLon: number;
  role: "groom" | "bride" | "neutral";
  manglikStatus: string;
  manglikEstimated: boolean;
}

export class AstroClient {
  constructor(
    private readonly base: string,
    private readonly key: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async chart(input: {
    date: string;
    time: string | null;
    timePrecision: string;
    latitude: number;
    longitude: number;
    timezone: string;
    followup?: string | null;
  }): Promise<ChartResult> {
    return this.post("/v1/charts", input);
  }

  async compatibility(a: Person, b: Person): Promise<CompatReport> {
    return this.post("/v1/compatibility", { a, b });
  }

  async batch(self: Person, others: Array<Person & { id: string }>): Promise<BatchRow[]> {
    if (!others.length) return [];
    const payload = await this.post<{ results: BatchRow[] }>("/v1/compatibility/batch", { self, others });
    return payload.results;
  }

  async mood(moonLon: number, on: string, timezone: string): Promise<MoonMood> {
    return this.post("/v1/mood", { moonLon, on, timezone });
  }

  async kootaTable(): Promise<{ count: number; rows: KootaEntry[] }> {
    const response = await this.fetchImpl(new URL("/v1/koota-table", this.base), { headers: { "x-astro-key": this.key } });
    if (!response.ok) throw new Error("koota table failed");
    return (await response.json()) as { count: number; rows: KootaEntry[] };
  }

  async places(query: string): Promise<Array<Record<string, unknown>>> {
    const url = new URL("/v1/places", this.base);
    url.searchParams.set("q", query);
    const response = await this.fetchImpl(url, { headers: { "x-astro-key": this.key } });
    if (!response.ok) throw new Error("place search failed");
    const body = (await response.json()) as { places: Array<Record<string, unknown>> };
    return body.places;
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const response = await this.fetchImpl(new URL(path, this.base), {
      method: "POST",
      headers: { "content-type": "application/json", "x-astro-key": this.key },
      body: JSON.stringify(body),
    });
    const payload = (await response.json()) as T & { detail?: { message?: string } };
    if (!response.ok) {
      throw new Error(payload.detail?.message ?? `astro ${response.status}`);
    }
    return payload;
  }
}
