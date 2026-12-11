import { useEffect, useRef, useState } from 'react';

function videoUrl(filename) {
  return `/media/${encodeURIComponent(filename)}`;
}

function Thumbnail({ video, active, onClick }) {
  return (
    <button
      type="button"
      className={`thumbnail${active ? ' selected' : ''}`}
      aria-label={`Play ${video.title}`}
      aria-current={active ? 'true' : undefined}
      onClick={onClick}
    >
      <video
        src={videoUrl(video.filename)}
        preload="metadata"
        muted
        playsInline
        aria-hidden="true"
        onLoadedMetadata={(event) => {
          const preview = event.currentTarget;
          if (Number.isFinite(preview.duration) && preview.duration > 0.1) preview.currentTime = 0.1;
        }}
      />
      <span className="thumbnail-title">{video.title}</span>
    </button>
  );
}

export default function WatchPage() {
  const playerRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const currentVideo = videos[currentIndex];

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/videos', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Failed to load videos');
        return response.json();
      })
      .then((result) => { setVideos(result); setLoading(false); })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') { setError(true); setLoading(false); }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const start = () => player.play().catch(() => {});
    if (player.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      start();
      return;
    }

    player.addEventListener('loadeddata', start, { once: true });
    return () => player.removeEventListener('loadeddata', start);
  }, [currentVideo]);

  function restart() {
    const player = playerRef.current;
    if (!player) return;
    player.currentTime = 0;
    player.play().catch(() => {});
  }

  function selectVideo(index) {
    if (index === currentIndex) {
      restart();
    } else {
      setCurrentIndex(index);
    }
  }

  // Wraps back to the first video after the last one ends.
  function playNext() {
    if (videos.length <= 1) {
      restart();
    } else {
      setCurrentIndex((index) => (index + 1) % videos.length);
    }
  }

  return (
    <main className="watch-page">
      <section className="player-stage" aria-label="Now playing">
        {currentVideo ? (
          <video
            key={currentVideo.id}
            ref={playerRef}
            src={videoUrl(currentVideo.filename)}
            aria-label={`Now playing: ${currentVideo.title}`}
            controls
            autoPlay
            muted
            playsInline
            onEnded={playNext}
          />
        ) : (
          <div className="player-empty">
            {loading ? 'Loading your videos…' : error ? 'Couldn’t load your videos. Please refresh the page.' : <>No videos yet. <a href="/upload">Upload videos</a> to start playing.</>}
          </div>
        )}
      </section>
      {videos.length > 0 && (
        <section className="playlist" aria-label="Choose a video">
          <div className="playlist-head">
            <span>PLAYLIST</span>
            <span>{String(currentIndex + 1).padStart(2, '0')} / {String(videos.length).padStart(2, '0')}</span>
          </div>
          <div className="thumbnail-strip">
            {videos.map((video, index) => (
              <Thumbnail key={video.id} video={video} active={index === currentIndex} onClick={() => selectVideo(index)} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
