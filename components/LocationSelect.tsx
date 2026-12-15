import { locations } from "@/lib/routes";

type Props = {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  defaultValue?: string;
  // Text for the empty choice, e.g. "Any location" in a filter.
  emptyLabel?: string;
};

export default function LocationSelect({ id, name, label, required = true, defaultValue = "", emptyLabel = "Choose a location" }: Props) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} required={required} defaultValue={defaultValue}>
        <option value="" disabled={required}>
          {emptyLabel}
        </option>
        {locations.map((loc) => (
          <option key={loc} value={loc}>
            {loc}
          </option>
        ))}
      </select>
    </div>
  );
}
