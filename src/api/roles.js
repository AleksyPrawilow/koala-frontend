export async function getRoles() {
  const response = await fetch("/api/roles");

  if (!response.ok) {
    throw new Error("Błąd pobierania ról");
  }

  return response.json();
}
