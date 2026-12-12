// Alternative: Use a dedicated function for more accurate flags

function countryCodeToFlagEmoji(countryCode: string): string {
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

export async function getCountryInfo(
  latitude: number,
  longitude: number,
): Promise<{ name: string; flag: string; code: string }> {
  const geoResponse = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
  );
  const geoData = await geoResponse.json();

  const countryCode = geoData.address?.country_code?.toUpperCase() || "";
  const countryName = geoData.address?.country || "Unknown";

  return {
    name: countryName,
    flag: countryCode ? countryCodeToFlagEmoji(countryCode) : "🌍",
    code: countryCode,
  };
}
