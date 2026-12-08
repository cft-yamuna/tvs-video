import { useEffect, useRef, useState } from 'react';

export default function UploadPage() {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [previewUrl, setPreviewUrl] = useState('');
  const [title, setTitle] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!files[0]) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [files]);

  function chooseFiles(nextFiles) {
    setFiles([...nextFiles]);
    setStatus('');
    setSuccess(false);
  }

  function submit(event) {
    event.preventDefault();
    if (!files.length) {
      setStatus('Choose videos to upload.');
      return;
    }

    const data = new FormData();
    if (files.length === 1) data.append('title', title);
    files.forEach((file) => data.append('videos', file));

    const request = new XMLHttpRequest();
    request.open('POST', '/api/videos');
    setUploading(true);
    setProgress(0);
    setStatus('');
    setSuccess(false);

    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 100));
    });
    request.addEventListener('load', () => {
      let result = {};
      try { result = JSON.parse(request.responseText); } catch { /* Use fallback message. */ }
      if (request.status === 201) {
        setProgress(100);
        setSuccess(true);
        setStatus(`${files.length} ${files.length === 1 ? 'video' : 'videos'} added to your library.`);
        window.setTimeout(() => { window.location.href = '/videos'; }, 700);
      } else {
        setStatus(result.error || 'Upload failed. Please try again.');
        setUploading(false);
        setProgress(null);
      }
    });
    request.addEventListener('error', () => {
      setStatus('Upload failed. Check your connection and try again.');
      setUploading(false);
      setProgress(null);
    });
    request.send(data);
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="/videos" aria-label="Frame home"><span className="brand-mark">▶</span> frame<span className="brand-dot">.</span></a>
        <nav aria-label="Main navigation">
          <a href="/videos">Your videos</a>
          <a className="active" href="/upload" aria-current="page">Upload</a>
        </nav>
      </header>

      <main className="page upload-page">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR STUDIO / 01</div>
        <div className="page-heading">
          <div>
            <h1>Bring your videos<br /><em>into the frame.</em></h1>
            <p>Add videos to your library and they’ll play in a continuous loop on the display page.</p>
          </div>
          <span className="heading-symbol" aria-hidden="true">↗</span>
        </div>

        <form className="upload-layout" onSubmit={submit}>
          <div className="upload-main">
            <label
              className={`dropzone${dragging ? ' dragging' : ''}`}
              htmlFor="video-input"
              onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={(event) => { event.preventDefault(); setDragging(false); }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                if (event.dataTransfer.files.length) chooseFiles(event.dataTransfer.files);
              }}
            >
              <input
                ref={inputRef}
                id="video-input"
                type="file"
                accept="video/mp4,video/webm,video/ogg,.mp4,.webm,.ogv"
                multiple
                onChange={(event) => chooseFiles(event.target.files)}
              />
              <span className="drop-prompt" hidden={files.length > 0}>
                <span className="upload-icon" aria-hidden="true">↑</span>
                <strong>Drop your videos here</strong>
                <span>or <u>browse files</u> to choose several</span>
                <small>MP4, WebM or Ogg · Max 500 MB each</small>
              </span>
              <video className="preview" src={previewUrl || undefined} controls hidden={!previewUrl} />
            </label>
            <div className="selected-file" hidden={!files.length}>
              <span>{files.length === 1 ? files[0]?.name : `${files.length} videos selected · Previewing ${files[0]?.name}`}</span>
              <button type="button" onClick={() => inputRef.current?.click()}>Change selection ↗</button>
            </div>
          </div>

          <div className="upload-side">
            <div className="form-heading"><span>01 / DETAILS</span><span className="detail-star" aria-hidden="true">✳</span></div>
            <label className="field-label" htmlFor="title-input">Title for a single video</label>
            <input
              id="title-input"
              type="text"
              maxLength="120"
              placeholder="Give your video a name"
              value={title}
              disabled={files.length > 1}
              onChange={(event) => setTitle(event.target.value)}
            />
            <p className="field-hint">With multiple videos, their file names become titles.</p>
            <div className="side-divider" />
            <div className="upload-note"><span aria-hidden="true">✦</span><p>Your videos will appear in <a href="/videos">Your videos</a> as soon as the upload finishes.</p></div>
            <div className="form-bottom">
              <div className="progress-wrap" hidden={progress === null}>
                <div className="progress-track"><div className="progress-bar" style={{ width: `${progress ?? 0}%` }} /></div>
                <span>{progress === 100 && success ? 'Upload complete' : `Uploading… ${progress ?? 0}%`}</span>
              </div>
              <p className={`status${success ? ' success' : ''}`} role="status" aria-live="polite">{status}</p>
              <button className="primary-button" type="submit" disabled={uploading}>
                {files.length > 1 ? `Upload ${files.length} videos` : 'Upload video'} <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </form>
      </main>
      <footer className="site-footer"><span>FRAME / VIDEO LIBRARY</span><span>MADE FOR THE MOMENTS THAT MOVE.</span></footer>
    </>
  );
}
