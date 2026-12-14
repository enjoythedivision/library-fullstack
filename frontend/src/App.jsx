import { useState, useEffect } from "react";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "./services/favoritesApi";
import Header from "./components/Header";
import Notifications from "./components/Notifications";
import AppRoutes from "./routes/AppRoutes";
import { getBooks, borrowBook, returnBook } from "./services/booksApi";
import { getCurrentUser, getAdminStatus } from "./services/authApi";

function App() {
  const [user, setUser] = useState(undefined);
  const [books, setBooks] = useState([]);
  const [booksError, setBooksError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [favoritesError, setFavoritesError] = useState("");

  async function refreshBooks() {
    try {
      const updatedBooks = await getBooks();
      setBooks(updatedBooks);
      setBooksError("");
    } catch {
      setBooksError("We couldn't refresh the collection. Please try again.");
    }
  }

  async function handleBorrow(bookId) {
    try {
      await borrowBook(bookId);
    } finally {
      await refreshBooks();
    }
  }

  async function handleReturn(bookId) {
    try {
      await returnBook(bookId);
    } finally {
      await refreshBooks();
    }
  }

  async function fetchCurrentUser() {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      await refreshFavorites();
    } catch {
      setUser(null);
      setFavorites([]);
    }
  }

  async function checkIsAdmin() {
    try {
      const data = await getAdminStatus();
      setIsAdmin(data.isAdmin);
    } catch {
      setIsAdmin(false);
    }
  }

  async function refreshFavorites() {
    setFavoritesError("");

    try {
      const updatedFavorites = await getFavorites();
      setFavorites(updatedFavorites);
    } catch (error) {
      setFavoritesError(error.message);
    }
  }

  async function handleAddFavorite(bookId) {
    setFavoritesError("");

    try {
      await addFavorite(bookId);
      await refreshFavorites();
    } catch (error) {
      setFavoritesError(error.message);
    }
  }

  async function handleRemoveFavorite(bookId) {
    setFavoritesError("");

    try {
      await removeFavorite(bookId);
      await refreshFavorites();
    } catch (error) {
      setFavoritesError(error.message);
    }
  }

  useEffect(() => {
    refreshBooks();
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (user) {
      checkIsAdmin();
    } else {
      setIsAdmin(false);
    }
  }, [user]);

  return (
    <div>
      <Header user={user} isAdmin={isAdmin} />

      <Notifications user={user} />

      <main>
        <AppRoutes
          favoritesError={favoritesError}
          favorites={favorites}
          handleAddFavorite={handleAddFavorite}
          handleRemoveFavorite={handleRemoveFavorite}
          books={books}
          booksError={booksError}
          user={user}
          isAdmin={isAdmin}
          handleBorrow={handleBorrow}
          handleReturn={handleReturn}
          refreshBooks={refreshBooks}
          refreshFavorites={refreshFavorites}
          fetchCurrentUser={fetchCurrentUser}
          setUser={setUser}
          setFavorites={setFavorites}
        />
      </main>
    </div>
  );
}

export default App;
