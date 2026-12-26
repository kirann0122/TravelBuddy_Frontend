export const Loading = ({ text = 'Loading…' }) => <p className="loading-note">{text}</p>;
export const ErrorNote = ({ error }) => (error ? <p className="form-error">{error.message || String(error)}</p> : null);
export const SuccessNote = ({ text }) => (text ? <p className="form-success">{text}</p> : null);
