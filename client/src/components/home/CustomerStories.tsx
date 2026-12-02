import { useEffect, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { databaseService } from '../../services/httpClient';

interface Testimonial {
  id?: string;
  name: string;
  company: string;
  rating: number;
  text: string;
  logoUrl?: string;
}

const metrics = [
  { value: '100+', label: 'Customers' },
  { value: '15+', label: 'AI projects' },
  { value: '99%', label: 'Client satisfaction' },
  { value: '3+', label: 'Countries served' },
];

export default function CustomerStories() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const quote = testimonials[activeIndex];

  useEffect(() => {
    let current = true;

    databaseService.getPublicTestimonials()
      .then(data => {
        if (current && Array.isArray(data)) setTestimonials(data);
      })
      .catch(error => console.error('Error fetching testimonials', error));

    return () => { current = false; };
  }, []);

  return (
    <section data-reveal className="home-proof" aria-labelledby="home-proof-title">
      <div className="home-wrap">
        <h2 id="home-proof-title" className="home-display">
          {quote ? 'What our partners say' : 'AssetMagnets in numbers'}
        </h2>
        <dl className="home-metrics" aria-label="AssetMagnets in numbers">
          {metrics.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {quote && (
          <div className="home-reviews">
            {testimonials.length > 1 && (
              <div className="home-reviews__index" role="group" aria-label="Choose a partner review">
                {testimonials.map((item, index) => (
                  <button
                    type="button"
                    key={item.id ?? `${item.name}-${index}`}
                    aria-pressed={activeIndex === index}
                    aria-controls="home-review"
                    onClick={() => setActiveIndex(index)}
                  >
                    <span>{item.name || item.company}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            <div id="home-review" className="home-reviews__quote" aria-live="polite">
              <figure key={activeIndex} className="home-reviews__content">
                <p className="home-reviews__rating">
                  <Star size={16} fill="currentColor" aria-hidden="true" /> {quote.rating} out of 5
                </p>
                <blockquote><p>{quote.text}</p></blockquote>
                <figcaption>
                  {quote.logoUrl && <img src={quote.logoUrl} alt="" loading="lazy" width={44} height={44} />}
                  <span><strong>{quote.name}</strong><span>{quote.company}</span></span>
                </figcaption>
              </figure>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
