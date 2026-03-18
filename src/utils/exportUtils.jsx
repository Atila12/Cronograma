import * as XLSX from "xlsx";

/**
 * Exporta a lista de itens para Excel (.xlsx)
 * Campos são mapeados para colunas amigáveis.
 */
export function exportToXLSX(items, filename = "cronograma.xlsx") {
  const rows = items.map((it) => ({
    Data: it.date,
    Início: it.startTime,
    Fim: it.endTime,
    Título: it.title,
    Responsável: it.owner,
    Local: it.location,
    Tags: (it.tags || []).join(", "),
    Observações: it.notes
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Cronograma");

  // Largura de colunas (opcional)
  const colWidths = [
    { wch: 12 }, // Data
    { wch: 8 },  // Início
    { wch: 8 },  // Fim
    { wch: 30 }, // Título
    { wch: 18 }, // Responsável
    { wch: 20 }, // Local
    { wch: 20 }, // Tags
    { wch: 40 }  // Observações
  ];
  ws["!cols"] = colWidths;

  XLSX.writeFile(wb, filename);
}

/**
 * Exporta a lista de itens para CSV (alternativa sem dependência externa no consumidor).
 */
export function exportToCSV(items, filename = "cronograma.csv") {
  const header = [
    "Data",
    "Início",
    "Fim",
    "Título",
    "Responsável",
    "Local",
    "Tags",
    "Observações"
  ];

  const escape = (value) => {
    if (value == null) return "";
    const str = String(value).replace(/"/g, '""');
    // Envolve em aspas se contém vírgula, aspas ou quebra de linha
    if (/[",\n]/.test(str)) {
      return `"${str}"`;
    }
    return str;
  };

  const lines = [
    header.join(","),
    ...items.map((it) =>
      [
        it.date,
        it.startTime || "",
        it.endTime || "",
        it.title || "",
        it.owner || "",
        it.location || "",
        (it.tags || []).join("; "),
        it.notes || ""
      ].map(escape).join(",")
    )
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}