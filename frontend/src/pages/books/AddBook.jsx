import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./BookForm.css";
import { addBook } from "../../services/booksApi";

export default function AddBook({ refreshBooks }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    try {
      await addBook({
        title: title.trim(),
        author: author.trim(),
        description,
        imageUrl,
      });

      await refreshBooks();
      navigate("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="form-page">
      <div className="form-card">
        <h1 className="form-title">Add a book</h1>
        <form className="form-fields" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="book-title">
              Title
            </label>
            <input
              id="book-title"
              name="title"
              className="form-input"
              value={title}
              placeholder="Book title"
              maxLength={150}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="book-author">
              Author
            </label>
            <input
              id="book-author"
              name="author"
              className="form-input"
              value={author}
              placeholder="Author's name"
              maxLength={150}
              onChange={(event) => setAuthor(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="book-description">
              Description <span className="field-optional">(optional)</span>
            </label>
            <textarea
              id="book-description"
              name="description"
              className="form-textarea"
              value={description}
              placeholder="Book description"
              maxLength={5000}
              onChange={(event) => setDescription(event.target.value)}
            />
            <p className="field-hint">{description.length} / 5000 characters</p>
          </div>
          <div className="field">
            <label htmlFor="image-url">Cover URL</label>
            {imgError && <p>Couldn't load cover preview.</p>}
            {imageUrl && <img src={imageUrl} width={90} onError={() => setImgError(true)}></img>}
            <textarea
              name="url"
              id="image-url"
              className="form-textarea"
              value={imageUrl}
              placeholder="Paste the URL here"
              onChange={(event) => {setImageUrl(event.target.value); setImgError(false)}}
            />
          </div>
          {error && <p className="feedback feedback-error">{error}</p>}
          <div className="form-actions">
            <button
              className="button button-primary"
              disabled={isSubmitting || title.trim() === "" || author.trim() === ""}
            >
              Add book
            </button>
            <Link className="button button-secondary" to="/">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
