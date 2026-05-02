import React from 'react';
import madhubani from '../../elemetns/madhubani.jfif';

const categories = [
  { name: 'Block Print', image: madhubani },
  { name: 'Kalamkari', image: madhubani },
  { name: 'Ikat', image: madhubani },
  { name: 'Handloom Sarees', image: madhubani },
  { name: 'Dupattas', image: madhubani },
  { name: 'Home Textiles', image: madhubani },
];

export default function Categories() {
  const handleCategoryClick = (name) => {
    console.log('Category clicked:', name);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="categories" aria-label="Product categories">
      <div className="categories__grid">
        {categories.map((category) => (
          <button
            key={category.name}
            type="button"
            onClick={() => handleCategoryClick(category.name)}
            className="category-pill"
            aria-label={`Browse ${category.name}`}
          >
            <span className="category-pill__ring" aria-hidden="true">
              <span className="category-pill__halo" />
              <span className="category-pill__image-wrap">
                <img
                  src={category.image}
                  alt={category.name}
                  className="category-pill__image"
                />
              </span>
            </span>
            <span className="category-pill__name">{category.name}</span>
            <span className="category-pill__sub">Artisan Crafted</span>
          </button>
        ))}
      </div>
    </section>
  );
}
