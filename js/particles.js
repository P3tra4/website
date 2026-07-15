/* ================================================================
   PARTICLES.JS — Canvas particle rendering engine
   ================================================================ */

'use strict';

(function() {
  // Helper to get a random item from an array
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // RENDER LOOP INTEGRATION
  // We hook into the global render loop defined in render-loop.js
  if (!window.RenderLoop) {
    console.warn("render-loop.js not found or loaded after particles.js. Particles will not animate.");
    window.initIntroParticles = () => {};
    window.initParticles = () => {};
    return;
  }

  /**
   * Creates and manages a particle system for a given canvas.
   * @param {HTMLCanvasElement} canvas - The canvas to draw on.
   * @param {object} options - Configuration for the particle system.
   */
  function createParticleSystem(canvas, options) {
    if (!canvas) return { update: () => {}, clear: () => {} };

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Use the existing ParticlePool from the window scope
    const pool = new window.ParticlePool(() => ({}), options.poolSize || 100);

    const colors = options.colors || ['rgba(255,182,193,0.7)'];
    const minSpeed = options.minSpeed || 0.1;
    const maxSpeed = options.maxSpeed || 0.5;
    const minSize = options.minSize || 1;
    const maxSize = options.maxSize || 3;
    const force = options.force || { x: 0, y: 0 };
    const maxParticles = options.maxParticles || 50;

    let width, height;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    }

    // Initialize on create
    resize();
    // Use a single resize listener if possible, but this is fine for now
    window.addEventListener('resize', resize);

    function createParticle(p) {
      p.x = Math.random() * width;
      p.y = Math.random() * height;
      p.vx = (Math.random() - 0.5) * (maxSpeed - minSpeed) + minSpeed;
      p.vy = (Math.random() - 0.5) * (maxSpeed - minSpeed) + minSpeed;
      p.life = Math.random() * 500 + 500;
      p.maxLife = p.life;
      p.size = Math.random() * (maxSize - minSize) + minSize;
      p.color = choice(colors);
      return p;
    }

    function update() {
      if (pool.size < maxParticles && Math.random() > 0.5) {
        createParticle(pool.acquire());
      }

      ctx.clearRect(0, 0, width, height);

      pool.active.forEach(p => {
        p.x += p.vx + force.x;
        p.y += p.vy + force.y;
        p.life -= 1;

        if (p.life <= 0 || p.x < -maxSize || p.x > width + maxSize || p.y < -maxSize || p.y > height + maxSize) {
          pool.release(p);
          return;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      ctx.globalAlpha = 1;
    }
    
    function clear() {
      if(ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
      pool.releaseAll();
    }

    return { update, clear };
  }

  // --- Particle System Instances ---

  let introSystem = null;
  let mainSystem = null;

  /**
   * Initializes the particle system for the intro scene.
   */
  window.initIntroParticles = function() {
    // Unsubscribe from any previous loops to be safe
    window.RenderLoop.unsubscribe('introParticles');
    window.RenderLoop.unsubscribe('mainParticles');

    const canvas = document.getElementById('particle-canvas-intro');
    introSystem = createParticleSystem(canvas, {
      maxParticles: 80,
      colors: ['rgba(255,192,203,0.7)','rgba(255,182,193,0.8)','rgba(240,150,170,0.7)','rgba(255,255,255,0.6)'],
      minSize: 1, maxSize: 4, minSpeed: 0.1, maxSpeed: 0.6,
    });
    
    // Subscribe to the global render loop with a unique ID
    window.RenderLoop.subscribe('introParticles', introSystem.update);
  };

  /**
   * Initializes the particle system for the main site.
   */
  window.initParticles = function() {
    // Stop and clean up the intro system
    window.RenderLoop.unsubscribe('introParticles');
    if (introSystem) {
        introSystem.clear();
        introSystem = null;
    }

    // Unsubscribe from any previous main loops to be safe
    window.RenderLoop.unsubscribe('mainParticles');

    const canvas = document.getElementById('particle-canvas');
    mainSystem = createParticleSystem(canvas, {
      maxParticles: 60,
      colors: ['rgba(232,105,138,0.6)','rgba(244,167,187,0.5)','rgba(255,248,243,0.7)'],
      minSize: 1, maxSize: 3.5, minSpeed: 0.05, maxSpeed: 0.4,
      force: { x: 0.1, y: -0.2 } // Gentle upward drift
    });

    // Subscribe to the global render loop with a unique ID
    window.RenderLoop.subscribe('mainParticles', mainSystem.update);
  };

})();
