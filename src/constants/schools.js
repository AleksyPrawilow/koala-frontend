/**
 * Temporary list of schools with stable placeholder UUIDs until the backend `schools` table
 * and GET /api/schools endpoint are introduced.
 */
export const PLACEHOLDER_SCHOOLS = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    name: "I Liceum Ogólnokształcące im. M. Kopernika (Warszawa)",
    category: "SECONDARY",
    categoryLabel: "Liceum i technikum",
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    name: "VIII Liceum Ogólnokształcące (Poznań)",
    category: "SECONDARY",
    categoryLabel: "Liceum i technikum",
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    name: "Technikum Informatyczne nr 3 (Kraków)",
    category: "SECONDARY",
    categoryLabel: "Liceum i technikum",
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    name: "Szkoła Podstawowa nr 1 im. A. Mickiewicza (Poznań)",
    category: "PRIMARY",
    categoryLabel: "Szkoła podstawowa",
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    name: "Szkoła Podstawowa nr 15 (Wrocław)",
    category: "PRIMARY",
    categoryLabel: "Szkoła podstawowa",
  },
];

/** Default event UUID used when no ?eventId= query parameter is supplied (until GET /api/events exists). */
export const DEFAULT_EVENT_ID = "11111111-1111-1111-1111-111111111111";
