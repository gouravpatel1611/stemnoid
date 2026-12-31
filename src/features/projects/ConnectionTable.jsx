export function ConnectionTable({ table: t }) {
  const notes = t.notes.some(Boolean);
  return <div className="scroll"><table>
    <thead><tr>{t.heads.map((h, i) => <th scope="col" key={i}>{h}</th>)}{notes && <th scope="col">Notes</th>}</tr></thead>
    <tbody>{t.rows.map((r, n) => <tr key={n}>{r.map((v, i) => <td key={i}>{v}</td>)}{notes && <td>{t.notes[n]}</td>}</tr>)}</tbody>
  </table></div>;
}
