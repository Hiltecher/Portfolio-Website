import { useCallback, useEffect, useState } from "react";
import { lockScroll, startSmoothScroll, stopSmoothScroll, ScrollTrigger } from "./lib/motion";
import Loader from "./components/Loader";
import Cursor from "./components/Cursor";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Toolkit from "./components/Toolkit";
import LogoStrip from "./components/LogoStrip";
import Experience from "./components/Experience";
import Outside from "./components/Outside";
import Contact from "./components/Contact";

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    startSmoothScroll();
    lockScroll(true);
    return () => {
      lockScroll(false);
      stopSmoothScroll();
    };
  }, []);

  const done = useCallback(() => {
    lockScroll(false);
    setReady(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  return (
    <div className="grain">
      {!ready && <Loader onDone={done} />}
      <Cursor />
      <Nav />
      <main>
        <Hero ready={ready} />
        <About />
        <Projects />
        <Toolkit />
        <LogoStrip />
        <Experience />
        <Outside />
        <Contact />
      </main>
    </div>
  );
}
