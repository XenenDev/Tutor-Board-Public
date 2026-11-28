const Header = () => {
  const handleFullScreen = () => {
    const element = document.documentElement; // Get the document element
    if (element.requestFullscreen) {
      element.requestFullscreen(); // Enter full screen
    } else if (element.mozRequestFullScreen) { // Firefox
      element.mozRequestFullScreen();
    } else if (element.webkitRequestFullscreen) { // Chrome, Safari, and Opera
      element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) { // IE/Edge
      element.msRequestFullscreen();
    }
  };

  return (
    <header>
      <img src="/assets/hhis_logo.png" alt="hhis logo" />
      <h1 onClick={handleFullScreen} style={{ cursor: 'pointer' }}>
        HHIS Tutor Board<br />
        {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </h1>
      <div>
        <p>
          Made by Xander van Pelt.
        </p>
      </div>
    </header>
  );
};

export default Header;
