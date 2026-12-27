import { motion } from 'framer-motion';

export function SplashScreen({ title, fading }: { title: string; fading: boolean }) {
  return (
    <div className="loading-splash" data-fading={fading} role="status" aria-label={title}>
      <img className="loading-splash-art" src={`${import.meta.env.BASE_URL}images/intro-splash.png`} alt="" />
      <motion.h1
        className="loading-splash-title display"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      >
        {title}
      </motion.h1>
    </div>
  );
}
