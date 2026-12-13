import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import * as signalR from "@microsoft/signalr";
import { API_URL } from "../services/apiConfig";

export default function Notifications({ user }) {
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 10000);

    return () => clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    if (!user) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_URL}/Notifications`)
      .withAutomaticReconnect([0, 0, 10000])
      .build();

    async function start() {
      try {
        await connection.start();
        console.log("SignalR Connected.");
      } catch (err) {
        console.log(err);
      }
    }
    function handleBookAvailable(book) {
      setNotification(
        <>
          Your favorite book{" "}
          <Link
            to={`/books/${book.bookId}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setNotification(null)}
          >
            {book.title}
          </Link>{" "}
          is available.
        </>,
      );
    }

    connection.on("BookAvailable", handleBookAvailable);

    start();
    return () => {
      connection.stop().catch(console.error);
    };
  }, [user]);

  return (
    notification && (
      <div className="notification-toast" role="status">
        <p>{notification}</p>
        <button
          type="button"
          aria-label="Close notification"
          onClick={() => setNotification(null)}
        >
          ×
        </button>
      </div>
    )
  );
}
