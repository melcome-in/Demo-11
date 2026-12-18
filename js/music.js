(function(){
  var music = document.getElementById("bgMusic");
  var btn = document.getElementById("musicToggle");
  var playing = false;
  var iconOn  = document.getElementById("musicIconOn");
  var iconOff = document.getElementById("musicIconOff");
  function showOn(){ iconOn.style.display="block"; iconOff.style.display="none"; }
  function showOff(){ iconOn.style.display="none"; iconOff.style.display="block"; }
  function live(){ btn.style.display = "flex"; playing = true; showOn(); }

  // ── The YouTube track ──
  // YouTube serves the audio; nothing is downloaded or re-hosted. The player
  // is built as soon as the API lands so that Enter only has to call play()
  // inside the guest's own tap, which is what autoplay policies require.
  // If it cannot play — embedding disabled, video pulled, YouTube blocked on
  // the guest's network — we hand over to the uploaded file so the invite is
  // never left silent.
  var ytId  = (typeof BGM_YOUTUBE_ID !== 'undefined') ? BGM_YOUTUBE_ID : '';
  var yt    = null;
  var ytOk  = false;   // player reported ready
  var ytOut = !ytId;   // YouTube is out of the picture — use the file
  var want  = false;   // the guest has tapped Enter

  function playFile(){
    if(!music.getAttribute('src')) return;   // nothing uploaded either
    music.volume = 0.6;
    music.play().then(live).catch(function(){});
  }
  function ytGiveUp(){
    if(ytOut) return;
    ytOut = true; yt = null;
    if(want && !playing) playFile();
  }
  function ytPlay(){
    try { yt.playVideo(); live(); } catch(e){ ytGiveUp(); }
  }
  function loadYT(){
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = ytGiveUp;
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = function(){
      try {
        yt = new YT.Player('bgmYt', {
          videoId: ytId,
          playerVars: { autoplay:0, controls:0, disablekb:1, fs:0, playsinline:1,
                        modestbranding:1, rel:0, loop:1, playlist:ytId },
          events: {
            onReady: function(){
              ytOk = true;
              try { yt.setVolume(55); } catch(e){}
              if(want) ytPlay();
            },
            onError: ytGiveUp,
            // loop:1 alone is unreliable for a single video, so close the loop here too
            onStateChange: function(e){
              if(e.data === YT.PlayerState.ENDED){ try { yt.seekTo(0); yt.playVideo(); } catch(_){} }
            }
          }
        });
      } catch(e){ ytGiveUp(); }
    };
    // the API never answered — don't leave a guest who tapped Enter in silence
    setTimeout(function(){ if(!ytOk && want && !playing) ytGiveUp(); }, 8000);
  }

  window.startBgMusic = function(){
    want = true;
    if(!ytOut){ if(ytOk) ytPlay(); return; }   // otherwise onReady picks it up
    playFile();
  };
  btn.addEventListener("click", function(){
    var useYt = yt && ytOk;
    if(playing){
      if(useYt){ try { yt.pauseVideo(); } catch(e){} } else { music.pause(); }
      playing = false; showOff();
    } else {
      if(useYt){ try { yt.playVideo(); } catch(e){} } else { music.play(); }
      playing = true; showOn();
    }
  });
  if(ytId) loadYT();
})();
