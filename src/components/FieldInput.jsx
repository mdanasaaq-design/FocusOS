import { SelectInput, TextInput } from "./ui.jsx";

export default function FieldInput({ field, value, onChange, disabled }) {
  const props = {
    disabled, "aria-required": Boolean(field.required), "aria-label": field.name,
    className: "mt-1 w-full", value: value ?? "",
    onChange: event => onChange(event.target.value),
  };
  if (field.type === "checkbox") return (
    <input type="checkbox" aria-label={field.name} aria-required={Boolean(field.required)}
      className="block mt-2 h-5 w-5 accent-brass-500" disabled={disabled}
      checked={value === true} onChange={event => onChange(event.target.checked)} />
  );
  if (field.type === "select") return (
    <SelectInput {...props}><option value="">Select…</option>
      {(Array.isArray(field.options) ? field.options.filter(option => typeof option === "string") : []).map(option => <option key={option} value={option}>{option}</option>)}
    </SelectInput>
  );
  if (field.type === "file") return <span className="block">File uploads unavailable. Existing references are preserved.</span>;
  if (field.type === "tags") return <TextInput {...props}
    value={Array.isArray(value) ? value.join(", ") : value ?? ""} placeholder="Separate tags with commas" />;
  if (["number", "percentage", "duration"].includes(field.type)) return (
    <TextInput {...props} type="number" step="any" min={field.type === "number" ? undefined : 0}
      max={field.type === "percentage" ? 100 : undefined} placeholder={field.unit} />
  );
  return <TextInput {...props} type={["time", "date", "url"].includes(field.type) ? field.type : "text"} />;
}
