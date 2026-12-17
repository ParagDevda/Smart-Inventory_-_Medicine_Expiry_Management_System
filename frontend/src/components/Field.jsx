export default function Field({ label, error, children }) {
  return <label>{label}{children}{error && <span className="field-error">{error}</span>}</label>
}
