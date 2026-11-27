export default Object.freeze({
  id: 'system-navigator', title: 'System Navigator',
  description: 'Kortlæg aktører, mandat og organisatoriske barrierer. Afvej dine handlemuligheder og planlæg næste skridt.',
  task: 'Navigér i organisationen', version: '0.1.0', status: 'beta', enabled: true,
  modes: ['Arbejd', 'Lær', 'Træn'],
  data: 'Kun fiktive eller ikke-personhenførbare oplysninger. Arbejdsdata ligger i sidens hukommelse; JSON og Markdown kan eksporteres lokalt. Ingen automatisk lagring eller afsendelse.',
  sources: [
    {title: 'Bryson, J. M. (2004). What to do when stakeholders matter. Public Management Review, 6(1), 21–53.', url:'https://doi.org/10.1080/14719030410001675722'},
    {title: 'Lipsky, M. (2010). Street-Level Bureaucracy. Russell Sage Foundation.', url:'https://www.russellsage.org/publications/book/street-level-bureaucracy'}
  ],
  href: '/vaerktoejer/system-navigator/'
});
