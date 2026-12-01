import { useEffect, useState } from "react";
import "../css/components.css";

// השוואה שמתאימה לטקסט, למספרים (גם כשהם מגיעים כמחרוזת, כמו id) ולבוליאני
function compareValues(a, b) {
  if (typeof a === "boolean" || typeof b === "boolean") return Number(a) - Number(b);
  const numA = Number(a);
  const numB = Number(b);
  if (a !== "" && b !== "" && !Number.isNaN(numA) && !Number.isNaN(numB)) return numA - numB;
  return String(a).localeCompare(String(b));
}

export default function Search({ data, fields, onResult, sort = false }) {
  const [searchField, setSearchField] = useState("all");
  const [query, setQuery] = useState("");
  const [sortField, setSortField] = useState("");

  useEffect(() => {
    let result = [...data];

    // Filter Logic...
    if (searchField === "completed-true") result = result.filter(i => i.completed === true);
    else if (searchField === "completed-false") result = result.filter(i => i.completed === false);
    else if (searchField !== "all" && query.trim()) {
      result = result.filter(item =>
        String(item[searchField]).toLowerCase().includes(query.toLowerCase())
      );
    }

    // Sort Logic...
    if (sortField) {
      result.sort((a, b) => compareValues(a[sortField], b[sortField]));
    }

    onResult(result);
  }, [data, searchField, query, sortField, onResult]);

  return (
    <div className="search-container">
      <select className="search-select" value={searchField} onChange={e => { setSearchField(e.target.value); setQuery(""); }}>
        <option value="all">🔍 חפש לפי...</option>
        {fields.map(f => f.isBool ? (
          <optgroup key={f.value} label={f.label}>
            <option value={`${f.value}-true`}>{f.label}: הושלם</option>
            <option value={`${f.value}-false`}>{f.label}: לא הושלם</option>
          </optgroup>
        ) : (
          <option key={f.value} value={f.value}>{f.label}</option>
        ))}
      </select>

      {searchField !== "all" && !searchField.includes("completed") && (
        <input className="search-input" placeholder="הקלד לחיפוש..." value={query} onChange={e => setQuery(e.target.value)} />
      )}

      {sort && <div>
        <select className="search-select" value={sortField} onChange={e => setSortField(e.target.value)}>
          <option value="">⇅ מיון</option>
          {fields.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </div>}
    </div>
  );
}
