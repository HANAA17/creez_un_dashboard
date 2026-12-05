import React, { useEffect, useState } from 'react';
import { staticFile, delayRender, continueRender } from 'remotion';

export const FONT = "'CairoN', 'Cairo', 'Noto Naskh Arabic', sans-serif";

export const Fonts = ({ children }) => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const css = `
@font-face{font-family:'CairoN';font-weight:700;src:url(${staticFile('fonts/cairo-arabic-700.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC;}
@font-face{font-family:'CairoN';font-weight:700;src:url(${staticFile('fonts/cairo-latin-700.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}`;
    const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el);
    Promise.all([document.fonts.load("700 40px CairoN", 'نورية'), document.fonts.load("700 40px CairoN", 'Abc')])
      .catch(() => {}).finally(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
};
