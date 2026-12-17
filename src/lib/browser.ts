// Ações que só existem no navegador: baixar um arquivo e copiar texto.

/** Dispara o download; devolve o tamanho em bytes, ou null se o navegador bloquear. */
export function saveFile(name: string, content: string, mimeType: string): number | null {
  const blob = new Blob([content], { type: mimeType });
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return blob.size;
  } catch {
    return null;
  }
}

/** Copia para a área de transferência; resolve false se o navegador bloquear. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
