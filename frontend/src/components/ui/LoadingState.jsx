const LoadingState = ({ label = "Loading your workspace..." }) => (
  <div className="loading-state" role="status">
    <span className="loading-spinner" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export default LoadingState;
