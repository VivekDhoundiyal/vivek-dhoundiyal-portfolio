const https = require('https');

function check(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          hasTitle: data.includes('How to Validate a Business Idea'),
          title: data.match(/<title>([^<]+)<\/title>/)?.[1] || 'no title',
          canonical: data.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || 'no canonical',
          stickersFound: data.includes('01-problem-lightbulb')
        });
      });
    }).on('error', err => resolve({ error: err.message }));
  });
}

async function run() {
  console.log('Checking /blog/validate-business-idea/:');
  const r1 = await check('https://vivek-dhoundiyal-portfolio.pages.dev/blog/validate-business-idea/');
  console.log(r1);

  console.log('\nChecking /blog/:');
  const r2 = await check('https://vivek-dhoundiyal-portfolio.pages.dev/blog/');
  console.log(r2);

  console.log('\nChecking /:');
  const r3 = await check('https://vivek-dhoundiyal-portfolio.pages.dev/');
  console.log({
    status: r3.status,
    hasValidateLink: r3.hasTitle,
    title: r3.title
  });
}

run();
