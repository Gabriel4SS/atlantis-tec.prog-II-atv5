import React, { useEffect, useState } from "react";

const EasterEgg: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    let timeout: number;
    const scheduleNextAppearance = () => {
      // Entre 30 segundos e 2 minutos
      const randomDelay =
        Math.floor(Math.random() * (120000 - 30000)) + 30000;

      timeout = window.setTimeout(() => {
        showEgg();
      }, randomDelay);
    };

    const showEgg = () => {
      const top = Math.random() * (window.innerHeight - 50);
      const left = Math.random() * (window.innerWidth - 50);

      setPosition({ top, left });
      setVisible(true);

      const audio = new Audio("/imagens/easter-egg.mp3");
      audio.volume = 1;
      audio.play().catch(() => {});

      setTimeout(() => {
        setVisible(false);
        audio.pause();
        audio.currentTime = 0;

        scheduleNextAppearance();
      }, 2000);
    };

    scheduleNextAppearance();

    return () => clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <img
      src="../../public/imagens/easter-egg.png"
      alt="Easter Egg"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: "40px",
        height: "40px",
        zIndex: 99999,
        pointerEvents: "none",
      }}
    />
  );
};

export default EasterEgg;