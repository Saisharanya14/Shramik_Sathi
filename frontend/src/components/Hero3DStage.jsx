import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

/**
 * Projects a rotating 3D geometric node network onto a lightweight canvas
 * behind the hero diorama for subtle spatial depth.
 */
function SpatialGridCanvas({ canvasRef }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;

    // Generate 3D points on two concentric spatial rings / octahedron cloud
    const nodes = [];
    const totalNodes = 26;
    for (let i = 0; i < totalNodes; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / totalNodes);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = i % 3 === 0 ? 155 : 115;
      nodes.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta),
        z: radius * Math.cos(phi),
        accent: i % 4 === 0,
      });
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let angleY = 0.4;
    let angleX = 0.25;

    const render = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const fov = 360;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = nodes.map((node) => {
        // Rotate around Y then X axis
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.z * cosY + node.x * sinY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + node.y * sinX;

        const scale = fov / (fov + z2 + 120);
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          scale,
          z: z2,
          accent: node.accent,
        };
      });

      // Draw sparse spatial edges
      for (let i = 0; i < projected.length; i += 1) {
        for (let j = i + 1; j < projected.length; j += 1) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 105) {
            const alpha = (1 - dist / 105) * 0.22;
            ctx.strokeStyle =
              projected[i].accent || projected[j].accent
                ? `rgba(251, 146, 60, ${alpha})`
                : `rgba(110, 231, 183, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      // Draw depth-sorted nodes
      projected
        .slice()
        .sort((a, b) => b.z - a.z)
        .forEach((p) => {
          const r = Math.max(1.8, 3.6 * p.scale);
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fillStyle = p.accent
            ? 'rgba(251, 146, 60, 0.8)'
            : 'rgba(167, 243, 208, 0.65)';
          ctx.fill();
        });

      if (!reducedMotion) {
        angleY += 0.0042;
        angleX = 0.24 + Math.sin(angleY * 0.6) * 0.08;
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [canvasRef]);

  return <canvas ref={canvasRef} className="hero-3d-canvas" aria-hidden="true" />;
}

export function Hero3DStage({
  totalOpen,
  isAuthenticated,
  dashboardPath,
  featuredJob,
}) {
  const sceneRef = useRef(null);
  const canvasRef = useRef(null);

  const handlePointerMove = (e) => {
    const el = sceneRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    el.style.setProperty('--scene-rx', `${(-py * 10).toFixed(2)}deg`);
    el.style.setProperty('--scene-ry', `${(px * 12).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = sceneRef.current;
    if (!el) return;
    el.style.setProperty('--scene-rx', '4deg');
    el.style.setProperty('--scene-ry', '-7deg');
  };

  const displayJob = featuredJob || {
    title: 'Rice Mill & Warehouse Skilled Crew',
    category: 'Rice Mill',
    dailyWage: 680,
    location: 'Danapur Industrial Belt',
    pincode: '800001',
    numberOfWorkers: 6,
    workDuration: '15 days',
    requiredSkills: ['Loading', 'Sorting', 'Machinery Care'],
    employer: { fullName: 'Mahadev Agro Mills' },
  };

  return (
    <section
      className="hero hero-3d-stage"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <div className="hero-ambient-orb hero-orb-emerald" aria-hidden="true" />
      <div className="hero-ambient-orb hero-orb-saffron" aria-hidden="true" />

      <div className="hero-grid">
        <div className="hero-copy">
          <span className="hero-tag">
            <span className="pulse-dot" aria-hidden="true" />
            Direct Local Hiring Network &bull; Zero Middlemen
          </span>

          <h1>
            Connecting Skilled Hands With{' '}
            <span className="hero-highlight">Trusted Daily Work</span>
          </h1>

          <p>
            Empowering labourers and local employers—contractors, farms, rice mills,
            water plants, and industries—with transparent daily wages, skill matching,
            and nearby pincode discovery.
          </p>

          <div className="hero-actions">
            <Link to="/jobs" className="btn btn-accent btn-lg">
              <Icon name="search" size={18} />
              <span>Browse Open Jobs ({totalOpen})</span>
            </Link>

            {!isAuthenticated ? (
              <>
                <Link to="/register" className="btn btn-glass btn-lg">
                  <span>Register Now</span>
                  <Icon name="arrowRight" size={17} />
                </Link>
                <Link to="/login" className="btn btn-glass-subtle btn-lg">
                  Login
                </Link>
              </>
            ) : (
              <Link to={dashboardPath} className="btn btn-glass btn-lg">
                <span>Go to My Dashboard</span>
                <Icon name="arrowRight" size={17} />
              </Link>
            )}
          </div>

          <div className="hero-metrics-strip">
            <div className="hero-metric-pill">
              <Icon name="shield" size={16} />
              <span>Verified RBAC Security</span>
            </div>
            <div className="hero-metric-pill">
              <Icon name="mapPin" size={16} />
              <span>Pincode Radius Matching</span>
            </div>
            <div className="hero-metric-pill">
              <Icon name="phone" size={16} />
              <span>Direct Employer Contact</span>
            </div>
          </div>
        </div>

        <div className="hero-3d-visual">
          <div className="hero-3d-scene" ref={sceneRef}>
            <SpatialGridCanvas canvasRef={canvasRef} />

            <div className="diorama-stack">
              <div className="diorama-backplate" aria-hidden="true" />

              <div className="diorama-float-chip diorama-chip-top">
                <Icon name="sparkles" size={15} />
                <span>Direct Pay &bull; 0% Commission</span>
              </div>

              <div className="diorama-main-card">
                <div className="diorama-card-header">
                  <span className="diorama-category-pill">
                    <Icon name="briefcase" size={14} />
                    <span>{displayJob.category}</span>
                  </span>
                  <span className="diorama-live-badge">Open Now</span>
                </div>

                <h3 className="diorama-job-title">{displayJob.title}</h3>

                <div className="diorama-wage-box">
                  <span className="diorama-wage-amount">₹{displayJob.dailyWage}</span>
                  <span className="diorama-wage-unit">/ day</span>
                </div>

                <div className="diorama-meta-list">
                  <div>
                    <Icon name="mapPin" size={14} />
                    <span>
                      {displayJob.location}
                      {displayJob.pincode ? ` • ${displayJob.pincode}` : ''}
                    </span>
                  </div>
                  <div>
                    <Icon name="users" size={14} />
                    <span>
                      {displayJob.numberOfWorkers} worker{displayJob.numberOfWorkers === 1 ? '' : 's'} &bull;{' '}
                      {displayJob.workDuration}
                    </span>
                  </div>
                </div>

                {displayJob.requiredSkills?.length > 0 && (
                  <div className="diorama-skills">
                    {displayJob.requiredSkills.slice(0, 3).map((skill, idx) => (
                      <span key={`${skill}-${idx}`} className="diorama-skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                <div className="diorama-card-footer">
                  <span className="diorama-employer">
                    By {displayJob.employer?.fullName || 'Verified Employer'}
                  </span>
                  {featuredJob?._id ? (
                    <Link to={`/jobs/${featuredJob._id}`} className="diorama-cta-link">
                      Inspect <Icon name="arrowRight" size={14} />
                    </Link>
                  ) : (
                    <Link to="/jobs" className="diorama-cta-link">
                      Explore <Icon name="arrowRight" size={14} />
                    </Link>
                  )}
                </div>
              </div>

              <div className="diorama-float-chip diorama-chip-bottom">
                <span className="status-dot-green" aria-hidden="true" />
                <span>Real-time Application Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

