import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import UploadPage from './UploadPage.jsx';
import WatchPage from './WatchPage.jsx';
import './styles.css';

function App() {
  const isUploadPage = window.location.pathname === '/upload';

  useLayoutEffect(() => {
    document.body.classList.toggle('watch-body', !isUploadPage);
    document.title = isUploadPage ? 'Upload · Frame' : 'Watch · Frame';
  }, [isUploadPage]);

  return isUploadPage ? <UploadPage /> : <WatchPage />;
}

createRoot(document.getElementById('root')).render(<App />);
