"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DatabaseIcon, SearchIcon } from "lucide-react";

type Commune = {
  com_code: string;
  com_name: string;
  com_current_code: string;
  dep_code: string;
  dep_name: string;
  reg_code: string;
  reg_name: string;
  arrdep_code: string;
  arrdep_name: string;
  epci_code: string;
  epci_name: string;
  ze2020_code: string;
  ze2020_name: string;
  bv2022_code: string;
  bv2022_name: string;
  com_name_upper: string;
  com_name_lower: string;
  com_area_code: string;
  com_type: string;
  com_is_mountain_area: string;
  com_siren_code: string;
  geo_point_2d: string;
};

export default function CommunesPage() {
  const [code, setCode] = useState("");
  const [commune, setCommune] = useState<Commune | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tableExists, setTableExists] = useState<boolean | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/communes/init")
      .then((res) => res.json())
      .then((data) => setTableExists(data.exists))
      .catch(() => setTableExists(false));
  }, []);

  async function handleInit() {
    setInitializing(true);
    setInitError(null);
    try {
      const res = await fetch("/api/communes/init", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setInitError(data?.error ?? "Erreur lors de l'initialisation");
        return;
      }
      setTableExists(true);
    } catch {
      setInitError("Erreur réseau");
    } finally {
      setInitializing(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setCommune(null);

    try {
      const res = await fetch(`/api/communes/${encodeURIComponent(trimmed)}`);
      if (res.status === 404) {
        setError(`Aucune commune trouvée pour le code « ${trimmed} »`);
        return;
      }
      if (!res.ok) {
        setError("Erreur lors de la recherche");
        return;
      }
      setCommune(await res.json());
    } catch {
      setError("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  function parseGeoPoint(raw: string) {
    try {
      const parsed = JSON.parse(raw);
      return { lon: parsed.lon as number, lat: parsed.lat as number };
    } catch {
      return null;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold">Recherche de commune</h1>
      <p className="text-muted-foreground mb-6">
        Entrez un code INSEE pour afficher les informations d&apos;une commune.
      </p>

      {tableExists === false && (
        <div className="mb-6 rounded-md border border-yellow-300 bg-yellow-50 p-4 text-sm dark:border-yellow-700 dark:bg-yellow-950">
          <p className="mb-3 font-medium text-yellow-800 dark:text-yellow-200">
            La table des communes n&apos;est pas initialisée.
          </p>
          <Button
            onClick={handleInit}
            disabled={initializing}
            variant="outline"
            size="sm"
          >
            <DatabaseIcon data-icon="inline-start" />
            {initializing
              ? "Initialisation en cours..."
              : "Initialiser les données"}
          </Button>
          {initError && <p className="text-destructive mt-2">{initError}</p>}
        </div>
      )}

      <form onSubmit={handleSearch} className="mb-8 flex gap-2">
        <Input
          placeholder="Ex : 75056"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="max-w-48"
        />
        <Button type="submit" disabled={loading}>
          <SearchIcon data-icon="inline-start" />
          {loading ? "Recherche..." : "Rechercher"}
        </Button>
      </form>

      {error && <p className="text-destructive mb-4 text-sm">{error}</p>}

      {commune && (
        <CommuneDetail commune={commune} parseGeoPoint={parseGeoPoint} />
      )}
    </div>
  );
}

function CommuneDetail({
  commune,
  parseGeoPoint,
}: {
  commune: Commune;
  parseGeoPoint: (raw: string) => { lon: number; lat: number } | null;
}) {
  const geo = parseGeoPoint(commune.geo_point_2d);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle className="text-xl">{commune.com_name}</CardTitle>
          <Badge variant="secondary">{commune.com_code}</Badge>
        </div>
        <CardDescription>
          {commune.dep_name} ({commune.dep_code}) &mdash; {commune.reg_name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <Row label="Type" value={commune.com_type} />
          <Row label="Code SIREN" value={commune.com_siren_code} />
          <Row
            label="Arrondissement"
            value={`${commune.arrdep_name} (${commune.arrdep_code})`}
          />
          <Row
            label="EPCI"
            value={`${commune.epci_name} (${commune.epci_code})`}
          />
          <Row
            label="Zone d'emploi 2020"
            value={`${commune.ze2020_name} (${commune.ze2020_code})`}
          />
          <Row
            label="Bassin de vie 2022"
            value={`${commune.bv2022_name} (${commune.bv2022_code})`}
          />
          <Row label="Zone montagne" value={commune.com_is_mountain_area} />
          {geo && (
            <Row
              label="Coordonnées"
              value={`${geo.lat.toFixed(5)}, ${geo.lon.toFixed(5)}`}
            />
          )}
        </dl>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground font-medium">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
