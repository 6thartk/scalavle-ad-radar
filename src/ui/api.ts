export async function enviar(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init });
  if (res.status === 401) {
    window.location.href = "/entrar";
    throw new Error("La sesión expiró.");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; id?: string };
  if (!res.ok) throw new Error(data.error || "No se pudo guardar.");
  return data;
}
