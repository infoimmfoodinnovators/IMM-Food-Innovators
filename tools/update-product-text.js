/*
 * Writes all products from data/products.js into products.html, so search engines and AI
 * assistants can read them without running scripts. Run it after changing data/products.js:
 *   node tools/update-product-text.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const window = { addEventListener() {} };
const sandbox = vm.createContext({ window, console });
['data/products.js', 'js/products.js'].forEach(file => vm.runInContext(read(file), sandbox));
const products = window.productsData;

const SITE = 'https://www.immfoodinnovators.in/';
const fact = (name, value) => value && { '@type': 'PropertyValue', name, value };
const list = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'B2B Dehydrated Powder & Spice Catalog',
  numberOfItems: products.length,
  itemListElement: products.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Product',
      name: p.name,
      category: p.category,
      description: p.description,
      image: SITE + encodeURI(p.image),
      brand: { '@type': 'Brand', name: 'IMM Food Innovators' },
      manufacturer: { '@type': 'Organization', name: 'IMM Food Innovators LLP', url: SITE },
      additionalProperty: [
        fact('Form', p.details.form), fact('Mesh size', p.details.mesh), fact('Moisture', p.details.moisture),
        fact('Packaging', p.details.packaging), fact('Shelf life', p.details.shelfLife), fact('Minimum order quantity', p.details.moq)
      ].filter(Boolean)
    }
  }))
};

let page = read('products.html');
const newline = page.includes('\r\n') ? '\r\n' : '\n';
const swap = (pattern, text) => {
  if (!pattern.test(page)) throw new Error('Marker not found in products.html: ' + pattern);
  page = page.replace(pattern, () => text);
};

const details = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
const [, open, json, close] = page.match(details);
const entries = JSON.parse(json).map(entry => entry['@type'] === 'ItemList' ? list : entry);
swap(details, open + '\n' + JSON.stringify(entries, null, 1).replace(/</g, '\\u003c') + '\n    ' + close);

const cards = products.map(p => window.renderProductCard(p).trim()).join('\n');
swap(/<!-- products:start -->[\s\S]*?<!-- products:end -->/, `<!-- products:start -->\n${cards}\n<!-- products:end -->`);
swap(/Showing \d+ Ingredients/, `Showing ${products.length} Ingredients`);

fs.writeFileSync(path.join(root, 'products.html'), page.replace(/\r?\n/g, newline));
console.log(`${products.length} products written to products.html`);
