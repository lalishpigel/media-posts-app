import { useState } from "react";
import "../css/components.css";

export default function AddItem({ fields, onSubmit }) {
  const initialState = Object.fromEntries(fields.map(f => [f.name, ""]));
  const [formData, setFormData] = useState(initialState);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmit) return;
    await onSubmit(formData);      // מחזיר את הנתונים למי שקורא
    setFormData(initialState);     // ניקוי הטופס אחרי שליחה
  };

  return (
    <form onSubmit={handleSubmit} className="add-item-form">
      {fields.map(field =>
        field.type === "textarea" ? (
          <textarea
            key={field.name}
            className="add-item-textarea"
            placeholder={field.placeholder}
            value={formData[field.name]}
            onChange={(e) => handleChange(field.name, e.target.value)}
          />
        ) : (
          <input
            key={field.name}
            className="add-item-input"
            type={field.type || "text"}
            placeholder={field.placeholder}
            value={formData[field.name]}
            onChange={(e) => handleChange(field.name, e.target.value)}
          />
        )
      )}
      <button type="submit" className="btn-add-submit">Add</button>
    </form>
  );
}
