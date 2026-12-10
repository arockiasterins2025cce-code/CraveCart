const steps = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];

export default function OrderProgress({ status }) {
  if (status === "Cancelled") return null;
  const activeStep = steps.indexOf(status);
  return <div className="order-progress" aria-label={`Order progress: ${status}`}>
    {steps.map((step, index) => <div className={`progress-step${index <= activeStep ? " complete" : ""}${index === activeStep ? " current" : ""}`} key={step}>
      <span className="progress-dot">{index < activeStep ? "✓" : index + 1}</span>
      <small>{step}</small>
    </div>)}
  </div>;
}
