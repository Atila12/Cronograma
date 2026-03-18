import { useEffect, useState } from "react";

const initialState = {
  date: "",
  startTime: "",
  endTime: "",
  title: "",
  owner: "",
  location: "",
  notes: "",
  tags: ""
};

export default function ScheduleForm({ onAdd, onUpdate, editingItem, onCancelEdit }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (editingItem) {
      // Preenche o formulário com o item em edição
      setForm({
        date: editingItem.date || "",
        startTime: editingItem.startTime || "",
        endTime: editingItem.endTime || "",
        title: editingItem.title || "",
        owner: editingItem.owner || "",
        location: editingItem.location || "",
        notes: editingItem.notes || "",
        tags: (editingItem.tags ?? []).join(", ")
      });
    } else {
      setForm(initialState);
    }
  }, [editingItem]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validações básicas
    if (!form.date || !form.title) {
      alert("Preencha pelo menos a Data e o Título.");
      return;
    }
    if (form.startTime && form.endTime && form.endTime < form.startTime) {
      alert("Hora final não pode ser menor que a hora inicial.");
      return;
    }

    const payload = {
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      title: form.title.trim(),
      owner: form.owner.trim(),
      location: form.location.trim(),
      notes: form.notes.trim(),
      tags: form.tags
        ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : []
    };

    if (editingItem) {
      onUpdate(editingItem.id, payload);
    } else {
      onAdd(payload);
    }

    setForm(initialState);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{editingItem ? "Editar atividade" : "Nova atividade"}</h2>

      <div className="grid">
        <div className="field">
          <label>Data *</label>
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Início</label>
          <input type="time" name="startTime" value={form.startTime} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Fim</label>
          <input type="time" name="endTime" value={form.endTime} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Título *</label>
          <input type="text" name="title" placeholder="Ex.: Reunião de kickoff" value={form.title} onChange={handleChange} required />
        </div>

        <div className="field">
          <label>Responsável</label>
          <input type="text" name="owner" placeholder="Ex.: Maria" value={form.owner} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Local</label>
          <input type="text" name="location" placeholder="Ex.: Sala 2A / Teams" value={form.location} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Tags (separadas por vírgula)</label>
          <input type="text" name="tags" placeholder="Ex.: sprint, cliente" value={form.tags} onChange={handleChange} />
        </div>

        <div className="field field-col-2">
          <label>Observações</label>
          <textarea name="notes" rows="3" placeholder="Detalhes adicionais" value={form.notes} onChange={handleChange} />
        </div>
      </div>

      <div className="row-end">
        {editingItem && (
          <button type="button" className="btn outline" onClick={onCancelEdit}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn">
          {editingItem ? "Salvar alterações" : "Adicionar"}
        </button>
      </div>
    </form>
  );
}