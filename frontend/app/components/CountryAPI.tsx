"use client";
import { useEffect, useState } from "react";
import { getCountryInfo } from "../lib/countryAPI";

type CountryInfo = { name: string; flag: string; code: string };

export default function CountryAPI() {
  const [country, setCountry] = useState<CountryInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation not supported by this browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const info = await getCountryInfo(
            position.coords.latitude,
            position.coords.longitude,
          );
          setCountry(info);
        } catch (err) {
          setError("Couldn't determine your location.");
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError("Location permission denied.");
        setLoading(false);
      },
    );
  }, []);

  if (loading) return <p className="text-muted mb-0">Detecting location...</p>;
  if (error) return <p className="text-muted small mb-0">{error}</p>;

  return (
    <>
      {country && (
        <span className="text-muted">
          {country.flag} {country.name}
        </span>
      )}
    </>
  );
}
