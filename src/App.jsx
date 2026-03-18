import { useEffect, useState } from "react";
import ScheduleForm from "./components/ScheduleForm";
import ScheduleTable from "./components/ScheduleTable";
import { exportToXLSX, exportToCSV } from "./utils/exportUtils";
import "./styles.css";

const STORAGE_KEY = "cronograma_items_v1";

export default function App() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // item em edição

  // Carrega do localStorage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setItems(JSON.parse(raw));
      } catch {
        setItems([]);
      }
    }
  }, []);

  // Persiste no localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item) => {
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), ...item }
    ]);
  };

  const updateItem = (id, updated) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...updated } : it)));
    setEditing(null);
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const clearAll = () => {
    if (window.confirm("Tem certeza que deseja limpar todo o cronograma?")) {
      setItems([]);
    }
  };

  const onExportXLSX = () => {
    exportToXLSX(items, "cronograma.xlsx");
  };

  const onExportCSV = () => {
    exportToCSV(items, "cronograma.csv");
  };

  return (
    <div className="container">
      <h1>CRONOGRAMA DE PROTOTIPAÇÃO TELAS HALLEY</h1>

      <ScheduleForm
        onAdd={addItem}
        onUpdate={updateItem}
        editingItem={editing}
        onCancelEdit={() => setEditing(null)}
      />

      <div className="actions">
        <button className="btn" onClick={onExportXLSX}>Baixar Excel (.xlsx)</button>
        <button className="btn outline" onClick={onExportCSV}>Baixar CSV (.csv)</button>
        <button className="btn danger" onClick={clearAll}>Limpar tudo</button>
      </div>

      <ScheduleTable
        items={items}
        onEdit={(item) => setEditing(item)}
        onDelete={deleteItem}
      />
    </div>
  );
}
