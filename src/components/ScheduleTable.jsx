export default function ScheduleTable({ items, onEdit, onDelete }) {
    // Ordena por data + hora inicial
    const sorted = [...items].sort((a, b) => {
      const da = `${a.date} ${a.startTime || "00:00"}`;
      const db = `${b.date} ${b.startTime || "00:00"}`;
      return da.localeCompare(db);
    });
  
    return (
      <div className="card">
        <h2>Atividades</h2>
  
        {sorted.length === 0 ? (
          <p>Nenhum item no cronograma ainda. Adicione uma atividade acima.</p>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Início</th>
                  <th>Fim</th>
                  <th>Título</th>
                  <th>Responsável</th>
                  <th>Local</th>
                  <th>Tags</th>
                  <th>Observações</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((it) => (
                  <tr key={it.id}>
                    <td>{it.date}</td>
                    <td>{it.startTime}</td>
                    <td>{it.endTime}</td>
                    <td>{it.title}</td>
                    <td>{it.owner}</td>
                    <td>{it.location}</td>
                    <td>{(it.tags || []).join(", ")}</td>
                    <td className="notes-cell">{it.notes}</td>
                    <td className="row-end">
                      <button className="btn small" onClick={() => onEdit(it)}>Editar</button>
                      <button className="btn small danger" onClick={() => onDelete(it.id)}>Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }