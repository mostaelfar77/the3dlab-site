import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { PAGES, ORIGIN, seoTags, businessJsonLd } from './lib/seo';
export { localize, splitPath } from './lib/route';
export const render = (url: string) => renderToString(<StaticRouter location={url}><App /></StaticRouter>);
