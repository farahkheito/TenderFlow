import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import LoginForm from './LoginForm';
import mylogo from '../../../assets/logo2.png';
import styles from './Auth.module.css';

export default function AuthCard({ onLoginSuccess }) {
  const { t } = useTranslation();
  const [successMsg, setSuccessMsg] = useState(false);
  const canvasRef = useRef(null);

  // Particle network background effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;
    let particles = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.r = Math.random() * 1.2 + 0.3;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.5 + 0.1;
        this.fade = Math.random() * 0.004 + 0.001;
        this.dir = 1;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha += this.fade * this.dir;
        if (this.alpha > 0.6 || this.alpha < 0.05) this.dir *= -1;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(9, 197, 214, ${this.alpha})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    let animationFrameId;
    function animate() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(201,169,110,${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleLoginSuccess = useCallback(() => {
    setSuccessMsg(true);
    setTimeout(() => {
      if (onLoginSuccess) onLoginSuccess();
    }, 1200);
  }, [onLoginSuccess]);

  return (
    <>
      <canvas ref={canvasRef} id={styles.bg}></canvas>

      <div className={`${styles.orb} ${styles.orb1}`}></div>
      <div className={`${styles.orb} ${styles.orb2}`}></div>
      <div className={`${styles.orb} ${styles.orb3}`}></div>

      <div className={styles.scene}>
        <div className={styles.card}>
          
          {/* Header & Logo */}
          <div className={styles.logo}>
            <div className={styles['logo-mark']}>
              <img src={mylogo} alt="Logo" className={styles.mainLogo} />
            </div>
            <h1>TenderFlow</h1>
          </div>

          {/* Sleek Toast Banner */}
          {successMsg && (
            <div className={styles.successBanner}>
              <span className={styles.successIcon}>✓</span>
              <span>{t('auth.login_success')}</span>
            </div>
          )}

          {/* Form Container */}
          <div className={styles.formWrap}>
            <LoginForm onSuccess={handleLoginSuccess} />
          </div>
        </div>
      </div>
    </>
  );
}