(function(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){
    els.forEach(function(el){ el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function(el){ observer.observe(el); });
  }

  var instagramVideo = document.querySelector('.ig-video');
  if (instagramVideo) {
    var loopStart = 68;
    var loopEnd = 83;
    instagramVideo.addEventListener('loadedmetadata', function(){
      instagramVideo.currentTime = loopStart;
    });
    instagramVideo.addEventListener('timeupdate', function(){
      if (instagramVideo.currentTime >= loopEnd) {
        instagramVideo.currentTime = loopStart;
      }
    });
    instagramVideo.addEventListener('ended', function(){
      instagramVideo.currentTime = loopStart;
      instagramVideo.play();
    });
  }
})();