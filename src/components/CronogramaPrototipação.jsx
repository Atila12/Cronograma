import React, { useMemo, useState, useEffect } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

dayjs.locale("pt-br");

// ---- Modelo de dados ----
const COLS = [
    { key: "etapa", label: "Prototipação", width: 280 },
    { key: "inicio", label: "Data de início", width: 110 },
    { key: "prioridade", label: "Prioridade", width: 100 },
    { key: "prazo", label: "Prazo final", width: 110 },
    { key: "status", label: "Status", width: 120 },
];

// Semente inicial (você pode trocar/vir do backend)
const SEED = [
    { etapa: "Pré - Recebimento", inicio: "06/01/2026", prioridade: "Alta", prazo: "22/01/2026", status: "Feito" },
    { etapa: "Recebimento", inicio: "06/01/2026", prioridade: "Alta", prazo: "22/01/2026", status: "Feito" },
    { etapa: "1ª Triagem", inicio: "22/01/2026", prioridade: "Média", prazo: "12/02/2026", status: "Feito" },
    { etapa: "Reparação", inicio: "12/02/2026", prioridade: "Média", prazo: "22/02/2026", status: "Feito" },
    { etapa: "Atualização / Etiqueta", inicio: "09/03/2026", prioridade: "Média", prazo: "19/03/2026", status: "Em andamento" },
    { etapa: "2ª Triagem / Etiqueta", inicio: "09/03/2026", prioridade: "Média", prazo: "19/03/2026", status: "Em andamento" },
    { etapa: "Relatórios Gerais", inicio: "06/03/2026", prioridade: "Alta", prazo: "16/03/2026", status: "Em andamento" },
];

const STATUS_OPTIONS = ["Feito", "Em andamento", "Não iniciado"];
const PRIORIDADE_OPTIONS = ["Alta", "Média", "Baixa"];

// ---- Helpers ----
const parseDate = (str) => {
    // aceita "DD/MM/YYYY" e normaliza
    const d = dayjs(str, ["DD/MM/YYYY", "D/M/YYYY"], true);
    return d.isValid() ? d : null;
};

const formatDate = (d) => (d ? dayjs(d).format("DD/MM/YYYY") : "");

const rowBgColor = (status) => {
    if (status === "Feito") return "#dff6dd";           // verde claro
    if (status === "Em andamento") return "#fff4ce";    // amarelo claro
    return "#f3f2f1";                                   // cinza bem claro
};

const storageKey = "cronograma_prototipacao_v1";

export default function CronogramaPrototipacao() {
    const [rows, setRows] = useState(SEED);
    const [sort, setSort] = useState({ key: "inicio", dir: "asc" });
    const [filterStatus, setFilterStatus] = useState("Todos");
    const [editingIndex, setEditingIndex] = useState(null);

    const [form, setForm] = useState({
        etapa: "",
        inicio: "",
        prioridade: "Média",
        prazo: "",
        status: "Não iniciado",
    });

    // ---- Persistência local ----
    useEffect(() => {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                setRows(JSON.parse(saved));
            } catch { }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify(rows));
    }, [rows]);

    // ---- Ordenação e Filtro ----
    const filtered = useMemo(() => {
        return rows.filter((r) => (filterStatus === "Todos" ? true : r.status === filterStatus));
    }, [rows, filterStatus]);

    const sorted = useMemo(() => {
        const arr = [...filtered];
        arr.sort((a, b) => {
            const { key, dir } = sort;
            let va = a[key], vb = b[key];

            // Ordenação por data correta
            if (key === "inicio" || key === "prazo") {
                const da = parseDate(va);
                const db = parseDate(vb);
                const na = da ? da.valueOf() : 0;
                const nb = db ? db.valueOf() : 0;
                return dir === "asc" ? na - nb : nb - na;
            }

            // Strings
            va = (va || "").toString().toLowerCase();
            vb = (vb || "").toString().toLowerCase();
            if (va < vb) return dir === "asc" ? -1 : 1;
            if (va > vb) return dir === "asc" ? 1 : -1;
            return 0;
        });
        return arr;
    }, [filtered, sort]);

    const setSortBy = (key) => {
        setSort((old) => (old.key === key ? { key, dir: old.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
    };

    // ---- CRUD ----
    const clearForm = () =>
        setForm({ etapa: "", inicio: "", prioridade: "Média", prazo: "", status: "Não iniciado" });

    const handleSubmit = (e) => {
        e.preventDefault();
        // validação simples de data
        const di = parseDate(form.inicio);
        const dp = parseDate(form.prazo);
        if (form.inicio && !di) return alert("Data de início inválida. Use DD/MM/AAAA.");
        if (form.prazo && !dp) return alert("Prazo final inválido. Use DD/MM/AAAA.");

        const payload = {
            ...form,
            inicio: form.inicio ? formatDate(di) : "",
            prazo: form.prazo ? formatDate(dp) : "",
        };

        if (editingIndex !== null) {
            const clone = [...rows];
            clone[editingIndex] = payload;
            setRows(clone);
            setEditingIndex(null);
        } else {
            setRows((r) => [...r, payload]);
        }
        clearForm();
    };

    const handleEdit = (idx) => {
        const r = rows[idx];
        setForm({ ...r });
        setEditingIndex(idx);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = (idx) => {
        if (window.confirm("Remover esta linha do cronograma?")) {
            setRows((r) => r.filter((_, i) => i !== idx));
            if (editingIndex === idx) {
                setEditingIndex(null);
                clearForm();
            }
        }
    };

    // ---- Exportar PDF (cliente) ----
    const exportPDF = () => {
        const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

        // Título
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("CRONOGRAMA DE PROTOTIPAÇÃO – TELAS HALLEY", 40, 40);

        // Cabeçalho azul
        const headStyles = {
            fillColor: [0, 94, 184], // azul
            textColor: [255, 255, 255],
            halign: "center",
            fontStyle: "bold",
        };

        // Linhas: cores por status
        const body = sorted.map((r) => [r.etapa, r.inicio, r.prioridade, r.prazo, r.status]);

        autoTable(doc, {
            startY: 60,
            head: [COLS.map((c) => c.label)],
            body,
            styles: { font: "helvetica", fontSize: 9, halign: "center" },
            headStyles: headStyles,
            didParseCell: (data) => {
                if (data.section === "body" && data.column.index === 0) {
                    // pinta a linha inteira conforme status (busca a última coluna)
                    const status = data.row.raw[4];
                    if (status === "Feito") data.cell.styles.fillColor = [223, 246, 221];        // verde claro
                    else if (status === "Em andamento") data.cell.styles.fillColor = [255, 244, 206]; // amarelo claro
                    else data.cell.styles.fillColor = [243, 242, 241];                           // cinza claro
                }
            },
            columnStyles: {
                0: { cellWidth: COLS[0].width },
                1: { cellWidth: COLS[1].width },
                2: { cellWidth: COLS[2].width },
                3: { cellWidth: COLS[3].width },
                4: { cellWidth: COLS[4].width },
            },
            theme: "grid",
            margin: { left: 40, right: 40 },
            didDrawCell: (data) => {
                // Aplica a cor da linha inteira igual à primeira célula
                if (data.section === "body" && data.column.index > 0) {
                    const firstCellColor = data.table.body[data.row.index].cells[0].styles.fillColor;
                    data.cell.styles.fillColor = firstCellColor;
                }
            },
        });

        doc.save("cronograma_prototipacao.pdf");
    };

    return (
        <div style={{ fontFamily: "Segoe UI, Roboto, Helvetica, Arial, sans-serif", padding: 16 }}>
            {/* Barra superior com data de hoje */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div />
                <div style={{
                    background: "#005EB8",
                    color: "#fff",
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontWeight: 600
                }}>
                    Hoje: {dayjs().format("DD/MM/YYYY")}
                </div>
            </div>

            {/* Título */}
            <h2 style={{
                background: "#d9eefc",
                border: "2px solid #0b6aa2",
                textAlign: "center",
                padding: "8px 12px",
                letterSpacing: 0.3
            }}>
                CRONOGRAMA DE PROTOTIPAÇÃO TELAS HALLEY
            </h2>

            {/* Controles */}
            <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "10px 0 16px" }}>
                <label>Status:&nbsp;</label>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option>Todos</option>
                    {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button onClick={exportPDF} style={{ marginLeft: "auto" }}>Exportar PDF</button>
            </div>

            {/* Tabela */}
            <div style={{ border: "1px solid #c8c6c4", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: COLS.map(c => `${c.width}px`).join(" "), background: "#005EB8", color: "#fff", fontWeight: 700 }}>
                    {COLS.map((c) => (
                        <div
                            key={c.key}
                            onClick={() => setSortBy(c.key)}
                            style={{ padding: "10px 8px", borderRight: "1px solid #004a91", cursor: "pointer", userSelect: "none", textAlign: "center" }}
                            title="Clique para ordenar"
                        >
                            {c.label} {sort.key === c.key ? (sort.dir === "asc" ? "▲" : "▼") : ""}
                        </div>
                    ))}
                </div>

                {sorted.map((r, idx) => (
                    <div
                        key={idx}
                        style={{
                            display: "grid",
                            gridTemplateColumns: COLS.map(c => `${c.width}px`).join(" "),
                            background: rowBgColor(r.status),
                            borderTop: "1px solid #e1dfdd",
                            alignItems: "center"
                        }}
                    >
                        <div style={{ padding: "8px 10px" }}>{r.etapa}</div>
                        <div style={{ textAlign: "center" }}>{r.inicio}</div>
                        <div style={{ textAlign: "center" }}>{r.prioridade}</div>
                        <div style={{ textAlign: "center" }}>{r.prazo}</div>
                        <div style={{ textAlign: "center", color: r.status === "Em andamento" ? "#0b6aa2" : "#107c10", fontWeight: 600 }}>
                            {r.status}
                        </div>
                        <div style={{ gridColumn: "1 / -1", padding: "6px 10px", display: "flex", gap: 8, justifyContent: "flex-end" }}>
                            <button onClick={() => handleEdit(rows.indexOf(r))}>Editar</button>
                            <button onClick={() => handleDelete(rows.indexOf(r))} style={{ color: "#a4262c" }}>Excluir</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} style={{ marginTop: 18, border: "1px solid #c8c6c4", borderRadius: 6, padding: 12, background: "#faf9f8" }}>
                <h3 style={{ marginTop: 0 }}>{editingIndex !== null ? "Editar item" : "Adicionar item"}</h3>
                <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 160px 160px 160px 180px" }}>
                    <div>
                        <label>Etapa</label>
                        <input value={form.etapa} onChange={(e) => setForm({ ...form, etapa: e.target.value })} placeholder="Ex: Qualidade" required />
                    </div>
                    <div>
                        <label>Data de início (DD/MM/AAAA)</label>
                        <input value={form.inicio} onChange={(e) => setForm({ ...form, inicio: e.target.value })} placeholder="DD/MM/AAAA" />
                    </div>
                    <div>
                        <label>Prioridade</label>
                        <select value={form.prioridade} onChange={(e) => setForm({ ...form, prioridade: e.target.value })}>
                            {PRIORIDADE_OPTIONS.map((p) => <option key={p}>{p}</option>)}
                        </select>
                    </div>
                    <div>
                        <label>Prazo final (DD/MM/AAAA)</label>
                        <input value={form.prazo} onChange={(e) => setForm({ ...form, prazo: e.target.value })} placeholder="DD/MM/AAAA" />
                    </div>
                    <div>
                        <label>Status</label>
                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                            {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <button type="submit">{editingIndex !== null ? "Salvar" : "Adicionar"}</button>
                    <button type="button" onClick={() => { setEditingIndex(null); clearForm(); }}>Limpar</button>
                </div>
            </form>
        </div>
    );
}