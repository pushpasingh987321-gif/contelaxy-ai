import https from 'https';

const API_KEY = 'AIzaSyC21X4xJKMIOqKwyqDoVmuUnY5UZrtn1ng';

const options = {
  hostname: 'generativelanguage.googleapis.com',
  path: `/v1beta/models?key=${API_KEY}`,
  method: 'GET'
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const json = JSON.parse(data);
    console.log('\n=== MODELS SUPPORTING generateContent ===\n');
    json.models
      .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent'))
      .forEach(m => console.log(m.name, '->', m.displayName));
  });
});

req.on('error', e => console.error('Error:', e));
req.end();
