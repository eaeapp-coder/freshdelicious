import { useState, useEffect } from 'react';
import { supabase, handleSupabaseError } from '../supabase';
import { Product, AppSettings, GalleryItem } from '../types';
import { motion } from 'motion/react';
import { MapPin, Clock, Star, ArrowRight, Instagram, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DEFAULT_SETTINGS = {
  whatsappNumber: "+1 (786) 806-2838",
  doorDashUrl: "https://www.doordash.com/store/26103813?utm_source=mx_share&aw=cL8yDCYTFNDZGddG",
  uberEatsUrl: "https://www.ubereats.com/store-browse-uuid/ab54a21b-48aa-5ccb-9e78-47cda1d271f9?diningMode=DELIVERY",
  openingHours: "Mon-Sat: 11am - 10pm | Sun: 12pm - 9pm"
};

export default function LandingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS as AppSettings);
  const navigate = useNavigate();

  useEffect(() => {
    // Initial fetch
    const fetchData = async () => {
      if (!supabase) return;
      const { data: prods, error: prodsErr } = await supabase.from('products').select('*');
      if (prodsErr) handleSupabaseError(prodsErr, 'select', 'products');
      else if (prods) setProducts(prods.filter(p => p.isActive).sort((a, b) => b.createdAt - a.createdAt));

      const { data: gal, error: galErr } = await supabase.from('gallery').select('*');
      if (galErr) handleSupabaseError(galErr, 'select', 'gallery');
      else if (gal) setGallery(gal.sort((a, b) => b.createdAt - a.createdAt));

      const { data: sets, error: setsErr } = await supabase.from('settings').select('*').eq('id', 'global').single();
      if (setsErr && setsErr.code !== 'PGRST116') handleSupabaseError(setsErr, 'select', 'settings');
      else if (sets) setSettings({ ...DEFAULT_SETTINGS, ...sets } as AppSettings);
    };

    fetchData();

    // Realtime subscriptions
    if (!supabase) return;
    const productsSub = supabase.channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchData)
      .subscribe();

    const gallerySub = supabase.channel('public:gallery')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery' }, fetchData)
      .subscribe();

    const settingsSub = supabase.channel('public:settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, fetchData)
      .subscribe();

    return () => {
      if (!supabase) return;
      supabase.removeChannel(productsSub);
      supabase.removeChannel(gallerySub);
      supabase.removeChannel(settingsSub);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white selection:bg-primary selection:text-white font-sans overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F0F0F]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-10 h-20 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-primary font-black text-2xl leading-none tracking-tighter uppercase whitespace-nowrap">Fresh & Delicious</span>
            <span className="text-[10px] lg:text-xs tracking-[0.3em] font-medium opacity-70 uppercase hidden sm:block mt-1">Argentine Street Food • Miami</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest">
            <a href="#menu" className="hover:text-primary transition-colors">Menu</a>
            <a href="#location" className="hover:text-primary transition-colors">Location</a>
            <a href="#gallery" className="hover:text-primary transition-colors">Gallery</a>
          </nav>
          <button onClick={() => navigate('/order')} className="bg-primary px-6 py-2.5 rounded-full font-bold text-xs tracking-widest uppercase hover:bg-secondary hover:text-black transition-colors">
            ORDER NOW
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-24 px-4 lg:px-10">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F0F]/90 via-[#0F0F0F]/80 to-[#0F0F0F] z-10" />
          <img 
            src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2574&auto=format&fit=crop" 
            alt="Argentine Street Food Background" 
            className="w-full h-full object-cover opacity-40 grayscale-[0.2]"
          />
        </div>
        
        <div className="relative z-20 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-neutral-900/50 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold mb-6 text-primary">
              <MapPin className="w-3 h-3" /> Miami, FL &#x2022; Authentic Argentine
            </div>
            <h1 className="text-6xl md:text-[5rem] lg:text-[6.5rem] font-black tracking-tighter uppercase leading-[0.85] mb-6">
              THE ULTIMATE <br/>
              <span className="text-primary">STREET FOOD</span> <br/>
              EXPERIENCE
            </h1>
            <p className="mt-6 text-lg text-neutral-400 font-medium leading-relaxed max-w-sm mb-8">
              Legendary Milanesa sandwiches, golden empanadas, and the best Choripán in Miami. Bold flavors, made fresh daily.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button onClick={() => navigate('/order')} className="w-full sm:w-auto bg-primary hover:bg-secondary hover:text-black text-black px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
                ORDER NOW <ArrowRight className="w-4 h-4" />
              </button>
              <a href="#location" className="w-full sm:w-auto bg-transparent hover:bg-neutral-900 border border-white/20 px-8 py-4 rounded-full text-white font-black text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
                GET DIRECTIONS
              </a>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden md:flex justify-end relative"
          >
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full" />
            <img 
              src="https://images.unsplash.com/photo-1619881589316-56c7f9e6b587?q=80&w=1200&auto=format&fit=crop" 
              alt="Delicious Milanesa Sandwich" 
              className="relative z-10 w-full max-w-lg aspect-square object-cover rounded-3xl -rotate-2 border border-white/10"
            />
          </motion.div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 px-4 lg:px-10 bg-[#0F0F0F] border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col mb-16 max-w-3xl">
            <h2 className="text-4xl md:text-[4rem] leading-[0.85] font-black uppercase tracking-tighter mb-6">Our <span className="text-primary">Menu</span></h2>
            <p className="text-neutral-400 text-lg font-medium leading-relaxed">Authentic recipes passed down through generations, crafted with the freshest ingredients to bring the true taste of Argentina to the streets of Miami.</p>
          </div>

          {products.length === 0 ? (
            <div className="text-center text-neutral-500 py-12 border border-dashed border-neutral-800 rounded-2xl">
              <p>Menu is currently being updated. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-white/10">
              {products.map((product) => (
                <div 
                  key={product.id}
                  className="border-b border-r border-white/10 p-6 flex flex-col justify-between hover:bg-neutral-900 transition-colors group"
                >
                  <div className="w-full aspect-square bg-primary/10 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <img 
                      src={product.imageUrl || "https://images.unsplash.com/photo-1628191140046-590d635cefd3?q=80&w=800&auto=format&fit=crop"} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                    />
                    <span className="absolute top-2 right-2 bg-primary text-[10px] font-bold px-2 py-1 rounded italic uppercase">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-black uppercase text-xl">{product.name}</h3>
                    <p className="text-[10px] text-neutral-500 uppercase mt-1 tracking-wider h-10 overflow-hidden line-clamp-2">{product.description}</p>
                    <button 
                      onClick={() => navigate(`/order/${product.id}`)}
                      className="mt-3 w-full border border-primary/50 text-primary text-[11px] font-black uppercase py-2 rounded-lg hover:bg-secondary hover:text-black hover:border-transparent transition-colors"
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Best Seller Highlight */}
      <section className="py-24 px-4 lg:px-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto bg-neutral-900 border border-white/10 p-8 md:p-16 relative">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[120px] pointer-events-none" />
          
          <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <div className="inline-block border border-primary/20 text-primary px-3 py-1 rounded text-[10px] font-bold tracking-widest uppercase mb-6 bg-primary/10">
                #1 Best Seller
              </div>
              <h2 className="text-5xl md:text-7xl font-black mb-6 uppercase tracking-tighter leading-[0.85]">
                The Classic <br/><span className="text-primary">Choripán</span>
              </h2>
              <p className="text-lg text-neutral-400 font-medium mb-8">
                A masterpiece of simplicity. Perfectly grilled Argentine chorizo inside a crusty baguette, drenched in our secret family chimichurri sauce. It's not just a sandwich; it's a religious experience.
              </p>
              <button onClick={() => navigate('/order')} className="bg-primary hover:bg-secondary text-black px-8 py-3 rounded font-black text-[11px] uppercase tracking-widest transition-colors">
                GET IT NOW
              </button>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1593504049359-74330189a345?q=80&w=1200&auto=format&fit=crop" 
                alt="Choripan" 
                className="w-full max-w-md mx-auto h-auto rounded-none shadow-2xl transition-transform duration-500 border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-24 px-4 lg:px-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-[0.85]">Our <span className="text-primary">Gallery</span></h2>
          {gallery.length === 0 ? (
            <div className="text-center text-neutral-500 py-12 border border-dashed border-neutral-800 rounded-2xl">
              <p>Check back soon for more mouth-watering photos!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {gallery.map(item => (
                <div key={item.id} className="border border-white/10 overflow-hidden">
                  <img src={item.imageUrl} alt="Gallery" className="w-full aspect-square object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Location & Reviews */}
      <section id="location" className="py-24 px-4 lg:px-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16">
          
          {/* Location details */}
          <div>
            <h2 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-[0.85]">Visit <span className="text-primary">Us</span></h2>
            
            <div className="space-y-8 mt-12 bg-neutral-900 border border-white/10 p-8">
              <div className="flex items-start gap-4">
                <div className="text-primary mt-1">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm uppercase tracking-widest font-black mb-1">Location</h3>
                  <p className="text-neutral-400 text-lg">350 NW 54 St,<br/>Miami, FL 33127</p>
                  <a href="https://maps.app.goo.gl/8EtNnDkUkHbvwbvo6" target="_blank" rel="noreferrer" className="inline-block mt-3 border border-white/20 text-[10px] font-black uppercase px-4 py-2 hover:bg-secondary hover:text-black hover:border-transparent transition-colors">
                    Get Directions
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="text-primary mt-1">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm uppercase tracking-widest font-black mb-1">Hours</h3>
                  <div className="text-neutral-400 text-lg whitespace-pre-line">
                    {settings.openingHours || DEFAULT_SETTINGS.openingHours}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="text-primary mt-1">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm uppercase tracking-widest font-black mb-1">Contact</h3>
                  <p className="text-neutral-400 text-lg">{settings.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber}</p>
                </div>
              </div>
            </div>

            {/* Google Maps iFrame */}
            <div className="mt-8 border border-white/10 h-64 grayscale-[0.8] contrast-125 hover:grayscale-0 transition-all duration-500">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3591.5641774435777!2d-80.20365758498263!3d25.823485783608778!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88d9b1a50c8fc69b%3A0xe5a3c94f1dd7cd3e!2s350%20NW%2054th%20St%2C%20Miami%2C%20FL%2033127!5e0!3m2!1sen!2sus!4v1683935275811!5m2!1sen!2sus" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={false} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>

          {/* Social Proof & Reviews */}
          <div className="flex flex-col">
            <h2 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-[0.85]">What They <span className="text-primary">Say</span></h2>
            
            <div className="flex-grow space-y-4 mt-8">
              {[
                { name: "Carlos M.", text: "Real deal Argentine street food. The Milanesa sandwich is huge and absolutely perfect.", rating: 5 },
                { name: "Sarah L.", text: "Best choripán I've had outside of Buenos Aires. The chimichurri is addictive!", rating: 5 },
                { name: "Miguel D.", text: "Great vibe, amazing empanadas. My new go-to lunch spot in Miami.", rating: 5 }
              ].map((review, i) => (
                <div key={i} className="bg-neutral-900/50 border border-white/10 p-6">
                  <div className="flex items-center gap-1 mb-3 text-primary">
                    <span className="text-primary">★</span><span className="text-primary">★</span><span className="text-primary">★</span><span className="text-primary">★</span><span className="text-primary">★</span>
                  </div>
                  <p className="text-neutral-300 italic mb-4">"{review.text}"</p>
                  <p className="font-black text-xs uppercase tracking-widest text-neutral-500">- {review.name}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 border border-white/10 bg-neutral-900 flex items-center justify-between group hover:border-primary/50 transition-colors cursor-pointer">
              <div>
                <h4 className="font-black uppercase tracking-widest text-sm mb-1 group-hover:text-primary transition-colors">Follow us on Instagram</h4>
                <p className="text-neutral-500 text-xs">@freshanddeliciousmiami</p>
              </div>
              <div className="bg-black text-white p-3 rounded-full flex items-center gap-2 group-hover:bg-primary transition-all">
                <Instagram className="w-5 h-5" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Footer Info Bar */}
      <footer className="h-24 md:h-20 bg-primary flex flex-col md:flex-row items-center justify-between px-4 md:px-10 py-4 text-black overflow-hidden gap-4">
        <div className="flex-1 flex gap-6 md:gap-12 items-center w-full justify-between md:justify-start">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold opacity-70 leading-tight">Address</span>
            <span className="font-black text-[10px] md:text-sm uppercase whitespace-nowrap">350 NW 54 ST, MIAMI, FL</span>
          </div>
          <div className="flex flex-col hidden sm:flex">
            <span className="text-[10px] uppercase font-bold opacity-70 leading-tight">Opening Hours</span>
            <span className="font-black text-sm uppercase">TUE-SUN: 12PM - 10PM</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold opacity-70 leading-tight">Instagram</span>
            <span className="font-black text-[10px] md:text-sm uppercase">@freshndeliciousmia</span>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <a href="https://maps.app.goo.gl/8EtNnDkUkHbvwbvo6" target="_blank" rel="noreferrer" className="bg-black text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-neutral-800 transition-colors cursor-pointer">
            <span className="text-[10px] font-black uppercase tracking-widest">Visit On Maps</span>
          </a>
          <button onClick={() => navigate('/admin')} className="text-black/50 hover:text-black transition-colors uppercase tracking-widest font-bold text-[10px]">
            Admin
          </button>
        </div>
      </footer>
    </div>
  );
}
