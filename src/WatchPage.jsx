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
    if (currentVideo) playerRef.current?.play().catch(() => {});
  }, [currentVideo]);

  function selectVideo(index) {
    if (index === currentIndex) {
      playerRef.current.currentTime = 0;
      playerRef.current.play().catch(() => {});
    } else {
      setCurrentIndex(index);
    }
  }

  function playNext() {
    if (videos.length === 1) {
      playerRef.current.currentTime = 0;
      playerRef.current.play().catch(() => {});
    } else {
      setCurrentIndex((index) => (index + 1) % videos.length);
    }
  }

  return (
    <main className="watch-page">
      <section className="player-stage" aria-label="Now playing">
        {currentVideo ? (
          <video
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
