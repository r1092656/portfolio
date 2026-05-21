document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Advanced Scroll Animations (Staggered Reveals)
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Handle staggered delays via data attribute
        const delay = entry.target.getAttribute('data-delay');
        if (delay) {
          setTimeout(() => {
            entry.target.classList.add('appear');
          }, parseInt(delay));
        } else {
          entry.target.classList.add('appear');
        }
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.fade-in, .slide-up-fade').forEach(el => {
    observer.observe(el);
  });

  // 1.5 Global Mouse Parallax Effect
  document.addEventListener('mousemove', (e) => {
    const parallaxElements = document.querySelectorAll('[data-parallax="true"]');
    
    // Calculate mouse position relative to the center of the screen
    const x = (e.clientX - window.innerWidth / 2);
    const y = (e.clientY - window.innerHeight / 2);

    parallaxElements.forEach(el => {
      const speed = el.getAttribute('data-parallax-speed') || 0.05;
      const xOffset = x * speed;
      const yOffset = y * speed;
      
      // We apply the transform but we must be careful not to overwrite existing transforms completely.
      // For elements like floating-avatar or orbs, a simple translate is fine.
      el.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
    });
  });

  // 2. Skills Dropdown Logic
  const skillItems = document.querySelectorAll('.skill-item');
  skillItems.forEach(item => {
    item.addEventListener('click', () => {
      // Close others (optional, but makes it cleaner)
      // skillItems.forEach(i => {
      //   if (i !== item) i.classList.remove('active');
      // });
      
      item.classList.toggle('active');
    });
  });

  // 3. Advanced 3D Card Logic (Tilt, Flip, and Glare Effect)
  const cards = document.querySelectorAll('.card-wrapper');

  cards.forEach(card => {
    const inner = card.querySelector('.card-inner');
    const front = card.querySelector('.card-front');
    
    // Dynamically inject glare element for the hover effect
    const glare = document.createElement('div');
    glare.classList.add('glare');
    front.appendChild(glare);

    // 3D Tilt and Glare positioning on Hover
    card.addEventListener('mousemove', (e) => {
      // Don't tilt if the card is currently flipped
      if (card.classList.contains('flipped')) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within the element
      const y = e.clientY - rect.top;  // y position within the element
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation (more subtle for premium feel)
      const rotateX = ((y - centerY) / centerY) * -8; 
      const rotateY = ((x - centerX) / centerX) * 8;
      
      inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      
      // Move glare reflection
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;
      glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.15), transparent 60%)`;
    });

    // Reset tilt and glare on mouse leave
    card.addEventListener('mouseleave', () => {
      if (!card.classList.contains('flipped')) {
        inner.style.transform = 'rotateX(0) rotateY(0)';
        glare.style.background = `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1), transparent 60%)`;
      }
    });

    // 3D Flip on Click
    card.addEventListener('click', (e) => {
      // Prevent flipping if clicking the button on the back
      if (e.target.classList.contains('card-btn')) return;
      
      card.classList.toggle('flipped');
      
      if (card.classList.contains('flipped')) {
        inner.style.transform = ''; // Let CSS handle the 180deg flip cleanly
      }
    });
  });
});

// Modal Logic for Certifications
window.openModal = function(imageSrc, title) {
  const modal = document.getElementById('certModal');
  const modalImage = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  
  if (modal && modalImage && modalTitle) {
    modalImage.src = imageSrc;
    modalTitle.textContent = title;
    modal.classList.add('active');
  }
};

window.closeModal = function() {
  const modal = document.getElementById('certModal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      const img = document.getElementById('modalImage');
      if (img) img.src = '';
    }, 400);
  }
};

// Close modal when clicking outside content
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('certModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }
});

// Filter Logic for Projects Page
document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterItems = document.querySelectorAll('.filter-item');

  if (filterBtns.length > 0 && filterItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        filterItems.forEach(item => {
          // Fade out
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          
          setTimeout(() => {
            if (item.classList.contains(filterValue)) {
              item.style.display = item.classList.contains('empty-state') ? 'flex' : 'flex';
              // Slight delay to allow display change to register before fading in
              setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
              }, 50);
            } else {
              item.style.display = 'none';
            }
          }, 300); // Wait for fade out transition (0.3s)
        });
      });
    });
  }
});

// Video Modal Logic
window.openVideoModal = function(videoSrc, title) {
  const modal = document.getElementById('videoModal');
  const video = document.getElementById('modalVideo');
  const modalTitle = document.getElementById('videoModalTitle');
  
  if (modal && video) {
    video.src = videoSrc;
    if (modalTitle) modalTitle.textContent = title;
    modal.classList.add('active');
    // Attempt auto-play
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log('Auto-play was prevented', error);
      });
    }
  }
};

window.closeVideoModal = function() {
  const modal = document.getElementById('videoModal');
  const video = document.getElementById('modalVideo');
  if (modal) {
    modal.classList.remove('active');
    if (video) {
      video.pause();
      setTimeout(() => {
        video.src = '';
      }, 400);
    }
  }
};

// Close video modal when clicking outside content
document.addEventListener('DOMContentLoaded', () => {
  const videoModal = document.getElementById('videoModal');
  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) {
        closeVideoModal();
      }
    });
  }
});
