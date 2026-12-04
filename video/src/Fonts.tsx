import React, {useState, useEffect} from 'react';
import {staticFile, delayRender, continueRender} from 'remotion';
import {loadFont} from '@remotion/fonts';

const defs = [
  ['CairoAr', 'cairo-arabic-700-normal.woff2', '700'],
  ['CairoAr', 'cairo-arabic-800-normal.woff2', '800'],
  ['CairoAr', 'cairo-arabic-900-normal.woff2', '900'],
  ['CairoLat', 'cairo-latin-800-normal.woff2', '800'],
  ['TajawalAr', 'tajawal-arabic-500-normal.woff2', '500'],
  ['TajawalAr', 'tajawal-arabic-700-normal.woff2', '700'],
  ['TajawalAr', 'tajawal-arabic-800-normal.woff2', '800'],
  ['Inter', 'Inter-Bold.otf', '700'],
  ['Inter', 'Inter-ExtraBold.otf', '800'],
] as const;

export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(defs.map(([family, f, weight]) => loadFont({family, url: staticFile('fonts/' + f), weight})))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch((e) => { throw e; });
  }, [handle]);
  return <>{children}</>;
};
