import {tr, type Language} from '../lib/language';

const shopLocales: Record<Language, string> = {
  en: 'en_EU', de: 'de_DE', fr: 'fr_FR', es: 'es_ES',
};

export default function Spreadshop({lang}: {lang: Language}) {
  const config = JSON.stringify({
    shopName: 'sabotage-wear',
    locale: shopLocales[lang],
    prefix: 'https://sabotage-wear.myspreadshop.de',
    baseId: 'myShop',
    updateMetadata: false,
  });
  // Keep the shop's scripts, styles and navigation inside its own document.
  const document = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SABOTAGE WEAR</title><style>body{margin:0;font-family:Arial,sans-serif}a{color:#e02040}</style></head>
<body><div id="myShop"><a href="https://sabotage-wear.myspreadshop.de" target="_blank" rel="noopener noreferrer">SABOTAGE WEAR ↗</a></div>
<script>var spread_shop_config = ${config};</script>
<script src="https://sabotage-wear.myspreadshop.de/shopfiles/shopclient/shopclient.nocache.js"></script>
</body></html>`;

  return <div className="wear-shop">
    <h3>{tr(lang, 'SHOP SABOTAGE WEAR', 'SABOTAGE WEAR SHOP', 'BOUTIQUE SABOTAGE WEAR', 'TIENDA SABOTAGE WEAR')}</h3>
    <iframe key={lang} title={tr(lang, 'SABOTAGE WEAR shop', 'SABOTAGE WEAR Shop', 'Boutique SABOTAGE WEAR', 'Tienda SABOTAGE WEAR')}
      srcDoc={document} loading="lazy" className="wear-shop-frame" />
  </div>;
}
