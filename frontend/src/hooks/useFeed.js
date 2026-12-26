import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';

/**
 * Feed state with cursor pagination.
 * `query` filters the feed, e.g. { scope: 'following' } or { author: 'maya' }; changing it starts over.
 */
export default function useFeed(query = {}) {
  const key = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString();
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false); // stops duplicate requests for the same page
  const generation = useRef(0); // answers for an older query are ignored

  const load = useCallback(async (from, gen) => {
    inFlight.current = true;
    setLoading(true);
    setError('');
    try {
      const data = await api.feed(key, from);
      if (gen !== generation.current) return;
      setPosts((prev) => {
        const base = from ? prev : [];
        const seen = new Set(base.map((p) => p.id));
        return [...base, ...data.posts.filter((p) => !seen.has(p.id))];
      });
      setCursor(data.nextCursor);
      setHasMore(Boolean(data.nextCursor));
    } catch (err) {
      if (gen === generation.current) setError(err.message);
    } finally {
      if (gen === generation.current) {
        inFlight.current = false;
        setLoading(false);
      }
    }
  }, [key]);

  // First page, and again whenever the query changes.
  useEffect(() => {
    const gen = ++generation.current;
    setPosts([]);
    setCursor(null);
    setHasMore(true);
    load(null, gen);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!inFlight.current) load(cursor, generation.current);
  }, [load, cursor]);

  const prependPost = useCallback((post) => setPosts((prev) => [post, ...prev]), []);

  /** Applies a change to one post; `change` receives the old post. */
  const updatePost = useCallback(
    (id, change) => setPosts((prev) => prev.map((p) => (p.id === id ? change(p) : p))),
    []
  );

  /** Merges fields into the author of every post by `username`, e.g. { isFollowing: true }. */
  const updateAuthor = useCallback(
    (username, fields) =>
      setPosts((prev) =>
        prev.map((p) => (p.author.username === username ? { ...p, author: { ...p.author, ...fields } } : p))
      ),
    []
  );

  return { posts, hasMore, loading, error, loadMore, prependPost, updatePost, updateAuthor };
}
