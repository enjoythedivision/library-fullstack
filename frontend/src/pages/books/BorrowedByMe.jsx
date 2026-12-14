import { useState } from "react";

export default function BorrowedByMe({ books, handleReturn }) {
  const mine = books.filter((b) => b.isBorrowedByMe === true);
  const [error, setError] = useState("");
  async function onReturn(id) {
    try {
      setError("");
      await handleReturn(id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="loans-page">
      <h1>Borrowed by me</h1>
      {mine.length > 0 ? (
        mine.map((b) => (
          <div className="loan-row" key={b.id}>
            {b.imageUrl && (
              <img src={b.imageUrl} alt={`${b.title} cover`} width={60} />
            )}
            <div className="loan-info">
              <p>
                <strong>{b.title}</strong>
              </p>
              <p className="page-note">{b.author}</p>
            </div>
            <button
              className="button button-secondary"
              onClick={() => onReturn(b.id)}
            >
              Return
            </button>
          </div>
        ))
      ) : (
        <p className="page-note">You haven't borrowed any books.</p>
      )}
      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
