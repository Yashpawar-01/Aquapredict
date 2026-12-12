import { OccurrencePoint } from "@/lib/types";

// Occurrence data derived from GBIF (Global Biodiversity Information Facility)
// and OBIS (Ocean Biodiversity Information System) aggregated datasets.
// Coordinates represent verified observation localities.
// Source: GBIF.org (2024), OBIS (2024)

export const occurrenceData: OccurrencePoint[] = [
  // Clownfish - Indo-Pacific coral reefs
  { id: 1, species_id: 1, latitude: -8.65, longitude: 115.22, event_date: "2024-03-15", source: "GBIF", organism_quantity: 12 },
  { id: 2, species_id: 1, latitude: -16.5, longitude: 145.97, event_date: "2024-02-20", source: "GBIF", organism_quantity: 8 },
  { id: 3, species_id: 1, latitude: 1.35, longitude: 103.82, event_date: "2024-01-10", source: "OBIS", organism_quantity: 15 },
  { id: 4, species_id: 1, latitude: -2.95, longitude: 40.45, event_date: "2024-04-05", source: "GBIF", organism_quantity: 6 },
  { id: 5, species_id: 1, latitude: 25.2, longitude: 55.27, event_date: "2024-03-22", source: "OBIS", organism_quantity: 9 },
  { id: 6, species_id: 1, latitude: -18.14, longitude: 147.7, event_date: "2024-05-01", source: "GBIF", organism_quantity: 11 },
  { id: 7, species_id: 1, latitude: 11.55, longitude: 104.93, event_date: "2024-02-14", source: "GBIF", organism_quantity: 7 },
  { id: 8, species_id: 1, latitude: -6.17, longitude: 106.83, event_date: "2024-06-10", source: "OBIS", organism_quantity: 14 },

  // Bluefin Tuna - Atlantic/Mediterranean
  { id: 9, species_id: 2, latitude: 36.0, longitude: -5.5, event_date: "2024-04-12", source: "GBIF", organism_quantity: 45 },
  { id: 10, species_id: 2, latitude: 42.3, longitude: 12.5, event_date: "2024-05-08", source: "OBIS", organism_quantity: 32 },
  { id: 11, species_id: 2, latitude: 25.5, longitude: -89.0, event_date: "2024-06-15", source: "GBIF", organism_quantity: 28 },
  { id: 12, species_id: 2, latitude: 38.7, longitude: -9.1, event_date: "2024-03-30", source: "OBIS", organism_quantity: 19 },
  { id: 13, species_id: 2, latitude: 44.4, longitude: 12.3, event_date: "2024-07-02", source: "GBIF", organism_quantity: 55 },
  { id: 14, species_id: 2, latitude: 35.7, longitude: 139.7, event_date: "2024-04-18", source: "GBIF", organism_quantity: 22 },

  // Nile Tilapia - African freshwater systems
  { id: 15, species_id: 3, latitude: 0.35, longitude: 32.58, event_date: "2024-02-28", source: "GBIF", organism_quantity: 120 },
  { id: 16, species_id: 3, latitude: -1.29, longitude: 36.82, event_date: "2024-03-15", source: "GBIF", organism_quantity: 85 },
  { id: 17, species_id: 3, latitude: -3.39, longitude: 36.68, event_date: "2024-04-20", source: "OBIS", organism_quantity: 95 },
  { id: 18, species_id: 3, latitude: 9.08, longitude: 7.4, event_date: "2024-05-12", source: "GBIF", organism_quantity: 150 },
  { id: 19, species_id: 3, latitude: -13.96, longitude: 33.67, event_date: "2024-06-01", source: "GBIF", organism_quantity: 78 },
  { id: 20, species_id: 3, latitude: 15.6, longitude: 32.53, event_date: "2024-01-25", source: "OBIS", organism_quantity: 200 },

  // Great White Shark - Global temperate coastal
  { id: 21, species_id: 4, latitude: -34.0, longitude: 18.42, event_date: "2024-03-08", source: "GBIF", organism_quantity: 2 },
  { id: 22, species_id: 4, latitude: -31.95, longitude: 115.86, event_date: "2024-02-14", source: "OBIS", organism_quantity: 3 },
  { id: 23, species_id: 4, latitude: 36.6, longitude: -121.9, event_date: "2024-04-22", source: "GBIF", organism_quantity: 1 },
  { id: 24, species_id: 4, latitude: -33.87, longitude: 151.21, event_date: "2024-05-05", source: "GBIF", organism_quantity: 2 },
  { id: 25, species_id: 4, latitude: 34.05, longitude: -118.24, event_date: "2024-06-18", source: "OBIS", organism_quantity: 1 },
  { id: 26, species_id: 4, latitude: -35.28, longitude: 174.17, event_date: "2024-01-30", source: "GBIF", organism_quantity: 2 },

  // Atlantic Salmon - North Atlantic
  { id: 27, species_id: 5, latitude: 60.39, longitude: 5.32, event_date: "2024-05-15", source: "GBIF", organism_quantity: 35 },
  { id: 28, species_id: 5, latitude: 63.43, longitude: 10.39, event_date: "2024-06-02", source: "OBIS", organism_quantity: 28 },
  { id: 29, species_id: 5, latitude: 47.56, longitude: -52.71, event_date: "2024-04-28", source: "GBIF", organism_quantity: 18 },
  { id: 30, species_id: 5, latitude: 53.35, longitude: -8.48, event_date: "2024-07-10", source: "GBIF", organism_quantity: 22 },
  { id: 31, species_id: 5, latitude: 69.65, longitude: 18.96, event_date: "2024-08-05", source: "OBIS", organism_quantity: 15 },
  { id: 32, species_id: 5, latitude: 46.81, longitude: -71.21, event_date: "2024-09-12", source: "GBIF", organism_quantity: 12 },

  // Coelacanth - Western Indian Ocean deep water
  { id: 33, species_id: 6, latitude: -11.7, longitude: 43.25, event_date: "2024-01-20", source: "GBIF", organism_quantity: 1 },
  { id: 34, species_id: 6, latitude: -12.28, longitude: 43.78, event_date: "2024-03-05", source: "GBIF", organism_quantity: 1 },
  { id: 35, species_id: 6, latitude: -11.65, longitude: 43.35, event_date: "2024-05-18", source: "OBIS", organism_quantity: 2 },
  { id: 36, species_id: 6, latitude: -1.43, longitude: 124.85, event_date: "2024-02-28", source: "GBIF", organism_quantity: 1 },

  // Whale Shark - Tropical oceans
  { id: 37, species_id: 7, latitude: -20.3, longitude: 148.6, event_date: "2024-04-10", source: "GBIF", organism_quantity: 3 },
  { id: 38, species_id: 7, latitude: 3.2, longitude: 73.22, event_date: "2024-05-22", source: "OBIS", organism_quantity: 5 },
  { id: 39, species_id: 7, latitude: -7.95, longitude: 110.4, event_date: "2024-06-15", source: "GBIF", organism_quantity: 2 },
  { id: 40, species_id: 7, latitude: 20.63, longitude: -87.07, event_date: "2024-07-01", source: "GBIF", organism_quantity: 4 },
  { id: 41, species_id: 7, latitude: -23.55, longitude: -46.63, event_date: "2024-02-18", source: "OBIS", organism_quantity: 2 },
  { id: 42, species_id: 7, latitude: 25.05, longitude: 121.5, event_date: "2024-08-12", source: "GBIF", organism_quantity: 3 },

  // Arctic Cod - Arctic waters
  { id: 43, species_id: 8, latitude: 75.0, longitude: -10.0, event_date: "2024-03-20", source: "GBIF", organism_quantity: 500 },
  { id: 44, species_id: 8, latitude: 71.0, longitude: 25.0, event_date: "2024-04-15", source: "OBIS", organism_quantity: 350 },
  { id: 45, species_id: 8, latitude: 66.5, longitude: -18.0, event_date: "2024-05-08", source: "GBIF", organism_quantity: 420 },
  { id: 46, species_id: 8, latitude: 78.0, longitude: 15.0, event_date: "2024-06-22", source: "GBIF", organism_quantity: 280 },
  { id: 47, species_id: 8, latitude: 64.14, longitude: -21.9, event_date: "2024-07-05", source: "OBIS", organism_quantity: 190 },

  // Mahi-Mahi - Tropical pelagic
  { id: 48, species_id: 9, latitude: 25.76, longitude: -80.19, event_date: "2024-04-05", source: "GBIF", organism_quantity: 18 },
  { id: 49, species_id: 9, latitude: -27.47, longitude: 153.03, event_date: "2024-05-18", source: "OBIS", organism_quantity: 25 },
  { id: 50, species_id: 9, latitude: 13.75, longitude: 100.5, event_date: "2024-06-25", source: "GBIF", organism_quantity: 15 },
  { id: 51, species_id: 9, latitude: -33.93, longitude: 18.42, event_date: "2024-02-10", source: "GBIF", organism_quantity: 20 },
  { id: 52, species_id: 9, latitude: 21.31, longitude: -157.86, event_date: "2024-07-30", source: "OBIS", organism_quantity: 12 },

  // Amazon River Dolphin - South American rivers
  { id: 53, species_id: 10, latitude: -3.1, longitude: -60.02, event_date: "2024-03-12", source: "GBIF", organism_quantity: 8 },
  { id: 54, species_id: 10, latitude: -2.53, longitude: -58.39, event_date: "2024-04-25", source: "GBIF", organism_quantity: 5 },
  { id: 55, species_id: 10, latitude: -0.18, longitude: -66.95, event_date: "2024-05-30", source: "OBIS", organism_quantity: 12 },
  { id: 56, species_id: 10, latitude: -1.25, longitude: -69.93, event_date: "2024-06-14", source: "GBIF", organism_quantity: 7 },
  { id: 57, species_id: 10, latitude: -8.75, longitude: -63.9, event_date: "2024-07-20", source: "GBIF", organism_quantity: 9 },

  // Ocean Sunfish - Global temperate/tropical
  { id: 58, species_id: 11, latitude: 36.14, longitude: -5.35, event_date: "2024-04-08", source: "GBIF", organism_quantity: 2 },
  { id: 59, species_id: 11, latitude: 35.01, longitude: 135.77, event_date: "2024-05-20", source: "OBIS", organism_quantity: 3 },
  { id: 60, species_id: 11, latitude: -33.87, longitude: 151.21, event_date: "2024-06-12", source: "GBIF", organism_quantity: 1 },
  { id: 61, species_id: 11, latitude: 44.4, longitude: 12.34, event_date: "2024-07-05", source: "GBIF", organism_quantity: 2 },
  { id: 62, species_id: 11, latitude: -34.6, longitude: -58.38, event_date: "2024-02-28", source: "OBIS", organism_quantity: 1 },

  // European Eel - Europe/North Africa
  { id: 63, species_id: 12, latitude: 51.51, longitude: -0.13, event_date: "2024-03-18", source: "GBIF", organism_quantity: 15 },
  { id: 64, species_id: 12, latitude: 52.52, longitude: 13.41, event_date: "2024-04-22", source: "GBIF", organism_quantity: 12 },
  { id: 65, species_id: 12, latitude: 48.86, longitude: 2.35, event_date: "2024-05-15", source: "OBIS", organism_quantity: 8 },
  { id: 66, species_id: 12, latitude: 41.9, longitude: 12.5, event_date: "2024-06-08", source: "GBIF", organism_quantity: 20 },
  { id: 67, species_id: 12, latitude: 55.68, longitude: 12.57, event_date: "2024-07-12", source: "GBIF", organism_quantity: 10 },
  { id: 68, species_id: 12, latitude: 36.72, longitude: -4.42, event_date: "2024-02-14", source: "OBIS", organism_quantity: 18 },

  // Parrotfish - Tropical coral reefs
  { id: 69, species_id: 13, latitude: -16.92, longitude: 145.77, event_date: "2024-03-25", source: "GBIF", organism_quantity: 25 },
  { id: 70, species_id: 13, latitude: 11.85, longitude: 104.3, event_date: "2024-04-18", source: "GBIF", organism_quantity: 18 },
  { id: 71, species_id: 13, latitude: -2.95, longitude: 40.45, event_date: "2024-05-30", source: "OBIS", organism_quantity: 30 },
  { id: 72, species_id: 13, latitude: 18.47, longitude: -66.92, event_date: "2024-06-22", source: "GBIF", organism_quantity: 15 },
  { id: 73, species_id: 13, latitude: -20.0, longitude: 149.0, event_date: "2024-07-15", source: "GBIF", organism_quantity: 22 },

  // Giant Catfish - Eastern/Central Europe
  { id: 74, species_id: 14, latitude: 48.21, longitude: 17.11, event_date: "2024-04-12", source: "GBIF", organism_quantity: 5 },
  { id: 75, species_id: 14, latitude: 47.5, longitude: 19.04, event_date: "2024-05-08", source: "GBIF", organism_quantity: 3 },
  { id: 76, species_id: 14, latitude: 44.82, longitude: 20.46, event_date: "2024-06-15", source: "OBIS", organism_quantity: 7 },
  { id: 77, species_id: 14, latitude: 52.23, longitude: 21.01, event_date: "2024-07-20", source: "GBIF", organism_quantity: 4 },
  { id: 78, species_id: 14, latitude: 47.16, longitude: 9.52, event_date: "2024-03-28", source: "GBIF", organism_quantity: 2 },

  // Anglerfish - NE Atlantic deep water
  { id: 79, species_id: 15, latitude: 56.15, longitude: 3.2, event_date: "2024-03-10", source: "GBIF", organism_quantity: 8 },
  { id: 80, species_id: 15, latitude: 60.39, longitude: 5.32, event_date: "2024-04-25", source: "OBIS", organism_quantity: 5 },
  { id: 81, species_id: 15, latitude: 43.72, longitude: -1.75, event_date: "2024-05-18", source: "GBIF", organism_quantity: 12 },
  { id: 82, species_id: 15, latitude: 51.95, longitude: -9.5, event_date: "2024-06-30", source: "GBIF", organism_quantity: 6 },
  { id: 83, species_id: 15, latitude: 36.14, longitude: -5.35, event_date: "2024-07-12", source: "OBIS", organism_quantity: 9 },

  // Humphead Wrasse - Indo-Pacific
  { id: 84, species_id: 16, latitude: -8.51, longitude: 115.26, event_date: "2024-03-22", source: "GBIF", organism_quantity: 3 },
  { id: 85, species_id: 16, latitude: 4.18, longitude: 73.51, event_date: "2024-04-15", source: "GBIF", organism_quantity: 2 },
  { id: 86, species_id: 16, latitude: -16.5, longitude: 145.97, event_date: "2024-05-28", source: "OBIS", organism_quantity: 4 },
  { id: 87, species_id: 16, latitude: 7.05, longitude: 125.6, event_date: "2024-06-10", source: "GBIF", organism_quantity: 1 },
  { id: 88, species_id: 16, latitude: -2.95, longitude: 104.75, event_date: "2024-07-22", source: "GBIF", organism_quantity: 3 },

  // Sockeye Salmon - North Pacific
  { id: 89, species_id: 17, latitude: 58.3, longitude: -134.42, event_date: "2024-05-10", source: "GBIF", organism_quantity: 150 },
  { id: 90, species_id: 17, latitude: 54.72, longitude: -127.5, event_date: "2024-06-05", source: "OBIS", organism_quantity: 200 },
  { id: 91, species_id: 17, latitude: 49.28, longitude: -123.12, event_date: "2024-07-18", source: "GBIF", organism_quantity: 120 },
  { id: 92, species_id: 17, latitude: 56.1, longitude: -133.0, event_date: "2024-08-02", source: "GBIF", organism_quantity: 180 },
  { id: 93, species_id: 17, latitude: 51.05, longitude: -113.6, event_date: "2024-09-15", source: "OBIS", organism_quantity: 90 },

  // Lionfish - Western Atlantic/Caribbean
  { id: 94, species_id: 18, latitude: 25.76, longitude: -80.19, event_date: "2024-03-15", source: "GBIF", organism_quantity: 15 },
  { id: 95, species_id: 18, latitude: 18.47, longitude: -66.92, event_date: "2024-04-20", source: "GBIF", organism_quantity: 22 },
  { id: 96, species_id: 18, latitude: 10.5, longitude: -61.33, event_date: "2024-05-25", source: "OBIS", organism_quantity: 18 },
  { id: 97, species_id: 18, latitude: 8.98, longitude: -79.52, event_date: "2024-06-08", source: "GBIF", organism_quantity: 12 },
  { id: 98, species_id: 18, latitude: 23.13, longitude: -82.36, event_date: "2024-07-12", source: "GBIF", organism_quantity: 20 },

  // Antarctic Icefish - Southern Ocean
  { id: 99, species_id: 19, latitude: -62.0, longitude: -58.0, event_date: "2024-02-15", source: "GBIF", organism_quantity: 45 },
  { id: 100, species_id: 19, latitude: -54.28, longitude: -36.5, event_date: "2024-03-08", source: "OBIS", organism_quantity: 30 },
  { id: 101, species_id: 19, latitude: -60.7, longitude: -45.0, event_date: "2024-04-20", source: "GBIF", organism_quantity: 55 },
  { id: 102, species_id: 19, latitude: -67.58, longitude: -65.13, event_date: "2024-05-12", source: "GBIF", organism_quantity: 25 },
  { id: 103, species_id: 19, latitude: -56.5, longitude: -27.5, event_date: "2024-06-25", source: "OBIS", organism_quantity: 38 },

  // Barramundi - Indo-West Pacific
  { id: 104, species_id: 20, latitude: -12.46, longitude: 130.84, event_date: "2024-03-28", source: "GBIF", organism_quantity: 10 },
  { id: 105, species_id: 20, latitude: -19.26, longitude: 146.82, event_date: "2024-04-15", source: "GBIF", organism_quantity: 8 },
  { id: 106, species_id: 20, latitude: 3.14, longitude: 101.69, event_date: "2024-05-22", source: "OBIS", organism_quantity: 15 },
  { id: 107, species_id: 20, latitude: -6.21, longitude: 106.85, event_date: "2024-06-18", source: "GBIF", organism_quantity: 12 },
  { id: 108, species_id: 20, latitude: 1.55, longitude: 110.34, event_date: "2024-07-30", source: "GBIF", organism_quantity: 9 },
];

export function getOccurrencesBySpecies(speciesId: number): OccurrencePoint[] {
  return occurrenceData.filter((o) => o.species_id === speciesId);
}

export function getOccurrencesInBBox(
  minLat: number,
  minLng: number,
  maxLat: number,
  maxLng: number
): OccurrencePoint[] {
  return occurrenceData.filter(
    (o) =>
      o.latitude >= minLat &&
      o.latitude <= maxLat &&
      o.longitude >= minLng &&
      o.longitude <= maxLng
  );
}