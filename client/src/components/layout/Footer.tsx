import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';

const quickLinks = [
  { name: 'About', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Products', href: '/products' },
  { name: 'Courses', href: '/courses' },
  { name: 'Careers', href: '/career' },
  { name: 'Insights', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-wrap pt-14 pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-white/15">
          <div className="sm:col-span-2 lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <img src="/Assetmagnet_logo.png" className="size-10 rounded-lg object-contain" alt="" loading="lazy" />
              <span className="font-heading text-xl font-extrabold tracking-tight text-white">
                ASSET<span className="text-brand-200">MAGNETS</span>
              </span>
            </Link>
            <p className="site-footer__muted mt-4 max-w-xs text-sm leading-relaxed">
              AI, custom software, and practical engineering training from AssetMagnets in Bhubaneswar.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="mb-4 text-sm font-bold text-brand-200">Explore</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {quickLinks.map(({ name, href }) => (
                <li key={href}>
                  <Link to={href} className="site-footer__muted hover:text-white transition-colors">{name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h2 className="mb-4 text-sm font-bold text-brand-200">Bhubaneswar office</h2>
            <ul className="site-footer__muted space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-200" aria-hidden="true" />
                <span>7th Floor, DLF Cybercity, Patia, Bhubaneswar, Odisha 751024</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-brand-200" aria-hidden="true" />
                <a href="mailto:info@assetmagnets.com" className="hover:text-white">info@assetmagnets.com</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-brand-200" aria-hidden="true" />
                <a href="tel:+919777295707" className="hover:text-white">+91 9777295707</a>
              </li>
            </ul>
            <Link to="/contact#inquiry-form-section" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-200 hover:text-white">
              Send an inquiry <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="site-footer__muted mt-7 flex flex-col sm:flex-row justify-between gap-4 text-xs">
          <p>&copy; {new Date().getFullYear()} ASSETMAGNETS Pvt Ltd. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
