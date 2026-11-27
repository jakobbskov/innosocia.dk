export const books = [
  {id:'hovedbogen', title:'Hovedbogen', subtitle:'Viden, dømmekraft og handling'},
  {id:'vaerk-a', title:'Værk A', subtitle:'Sociale problemer og problemforståelser'},
  {id:'vaerk-b', title:'Værk B', subtitle:'Socialpolitik og velfærdsstat'},
  {id:'vaerk-c', title:'Værk C', subtitle:'Metode og videnskabsteori'},
  {id:'vaerk-d', title:'Værk D', subtitle:'Ret, rehabilitering og tværfaglige krydsfelter'}
];
export const themes = {
  'faglig-doemmekraft':'Faglig dømmekraft', 'organisatorisk-navigation':'Organisatorisk navigation',
  'borgerinddragelse':'Borgerinddragelse', 'metode-og-evidens':'Metode og evidens',
  'jura-og-retssikkerhed':'Jura og retssikkerhed', 'socialpolitik-og-velfaerd':'Socialpolitik og velfærd',
};
export const themeName = id => themes[id] ?? id.replaceAll('-', ' ');
