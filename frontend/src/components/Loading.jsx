export default function Loading({ label = "Loading delicious things…" }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}
