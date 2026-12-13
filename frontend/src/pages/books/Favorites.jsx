import { Link } from "react-router-dom";
import { getFavoritesCount } from "../../services/favoritesApi";
import { useEffect } from "react";

export default function Favorites({
  favorites,
  favoritesError,
  handleRemoveFavorite,
}) {
  
  //temporarily display favorites count in console:
  async function handleCheckCount() {
    try {
      const data = await getFavoritesCount();
      console.log(data.count);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    handleCheckCount();
  }, []);

  return (
    <section className="favorites-page">
      <h1>My favorites</h1>

      {favoritesError && (
        <p className="feedback feedback-error" role="alert">
          {favoritesError}
        </p>
      )}

      {favorites.length === 0 ? (
        !favoritesError && (
          <p className="page-note">Your favorites are empty.</p>
        )
      ) : (
        <div>
          {favorites.map((favorite) => (
            <div className="favorite-row" key={favorite.id}>
              {favorite.imageUrl && (
                <img src={favorite.imageUrl} alt={`${favorite.title} cover`} />
              )}

              <div className="favorite-info">
                <p>
                  <strong>
                    <Link to={`/books/${favorite.id}`}>{favorite.title}</Link>
                  </strong>
                </p>
                <p className="page-note">{favorite.author}</p>
              </div>

              <button
                className="button button-secondary"
                onClick={() => handleRemoveFavorite(favorite.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
