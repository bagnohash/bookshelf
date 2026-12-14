export default function Toast({ message }: { message: string }) {
  return (
    <div className="toast show" id="toast" role="status" aria-live="polite" hidden={!message}>
      {message}
    </div>
  );
}
